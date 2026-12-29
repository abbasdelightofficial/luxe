import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStripeClient, verifySimulatedWebhook } from "@/lib/payments";
import { buildOrderConfirmationHtml, sendTransactionalEmail } from "@/lib/email";
import { formatMinor } from "@/lib/currency";

async function fulfillPaidOrder(params: {
  eventId: string;
  provider: string;
  eventType: string;
  orderNumber: string;
  paymentReference?: string;
}) {
  const existingEvent = await prisma.processedWebhookEvent.findUnique({
    where: { id: params.eventId },
  });
  if (existingEvent) {
    return { skipped: true };
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: params.orderNumber },
    include: { items: true },
  });
  if (!order) {
    return { error: "Order not found" };
  }

  if (order.paymentStatus === "PAID") {
    await prisma.processedWebhookEvent.create({
      data: {
        id: params.eventId,
        provider: params.provider,
        eventType: params.eventType,
      },
    });
    return { alreadyPaid: true };
  }

  await prisma.$transaction(async (tx) => {
    await tx.processedWebhookEvent.create({
      data: {
        id: params.eventId,
        provider: params.provider,
        eventType: params.eventType,
      },
    });

    for (const item of order.items) {
      if (item.variantId) {
        const updated = await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            stockQty: { gte: item.quantity },
          },
          data: {
            stockQty: { decrement: item.quantity },
          },
        });
        if (updated.count === 0) {
          throw new Error(`Insufficient stock for SKU ${item.sku}`);
        }
      }
    }

    if (order.couponId) {
      await tx.coupon.update({
        where: { id: order.couponId },
        data: { usesCount: { increment: 1 } },
      });
    }

    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        fulfillmentStatus: "PAID",
        paymentReference: params.paymentReference ?? order.paymentReference,
      },
    });

    await tx.orderStatusEvent.create({
      data: {
        orderId: order.id,
        status: "PAID",
        title: "Payment verified & inventory reserved",
        note: `Confirmed via ${params.provider} webhook.`,
      },
    });

    if (order.userId) {
      const userCart = await tx.cart.findUnique({ where: { userId: order.userId } });
      if (userCart) {
        await tx.cartItem.deleteMany({ where: { cartId: userCart.id } });
      }
    }
  });

  const currency = await prisma.currencyRate.findUnique({
    where: { code: order.currencyCode },
  });
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  await sendTransactionalEmail({
    to: order.email,
    subject: `Order confirmed — ${order.orderNumber} | LUXE TRESSES`,
    html: buildOrderConfirmationHtml({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      totalFormatted: formatMinor(order.chargedTotalMinor, {
        code: order.currencyCode,
        minorUnitDigits: currency?.minorUnitDigits ?? 2,
      }),
      deliveryWindow: order.estimatedDeliveryWindow,
      dutyMode: order.dutyMode,
      trackingUrl: `${appUrl}/track-order?order=${encodeURIComponent(order.orderNumber)}`,
    }),
  });

  return { fulfilled: true };
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const stripeSig = req.headers.get("stripe-signature");
  const simSig = req.headers.get("x-luxe-sim-signature");

  // 1. Live Stripe webhook verification
  const stripe = getStripeClient();
  if (stripe && stripeSig && process.env.STRIPE_WEBHOOK_SECRET) {
    try {
      const event = stripe.webhooks.constructEvent(
        rawBody,
        stripeSig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
      if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const orderNumber = session.metadata?.orderNumber;
        if (orderNumber) {
          await fulfillPaidOrder({
            eventId: event.id,
            provider: "stripe",
            eventType: event.type,
            orderNumber,
            paymentReference: session.id,
          });
        }
      }
      return NextResponse.json({ received: true });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid Stripe signature" },
        { status: 400 }
      );
    }
  }

  // 2. Signed simulated webhook (local development / portfolio demo fallback)
  if (simSig && verifySimulatedWebhook(rawBody, simSig)) {
    try {
      const payload = JSON.parse(rawBody) as {
        eventId: string;
        orderNumber: string;
        paymentReference?: string;
      };
      const result = await fulfillPaidOrder({
        eventId: payload.eventId,
        provider: "stripe_sim",
        eventType: "payment_intent.succeeded",
        orderNumber: payload.orderNumber,
        paymentReference: payload.paymentReference,
      });
      return NextResponse.json({ received: true, ...result });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Webhook processing failed" },
        { status: 409 }
      );
    }
  }

  return NextResponse.json({ error: "Missing or invalid webhook signature" }, { status: 401 });
}

