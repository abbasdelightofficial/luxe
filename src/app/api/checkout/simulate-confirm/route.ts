import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { GUEST_CART_COOKIE_NAME } from "@/lib/auth";
import { isLiveStripeConfigured, signSimulatedWebhook } from "@/lib/payments";

export async function POST(req: NextRequest) {
  if (isLiveStripeConfigured()) {
    return NextResponse.json(
      { error: "Simulation disabled while live Stripe keys are configured." },
      { status: 403 }
    );
  }

  const body = (await req.json().catch(() => null)) as {
    orderNumber?: string;
    simRef?: string;
  } | null;

  if (!body?.orderNumber || !body?.simRef) {
    return NextResponse.json({ error: "Missing orderNumber or simRef" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: body.orderNumber },
    select: { orderNumber: true, paymentReference: true, paymentStatus: true, paymentProvider: true },
  });

  if (!order || order.paymentProvider !== "stripe_sim" || order.paymentReference !== body.simRef) {
    return NextResponse.json({ error: "Invalid simulation reference" }, { status: 404 });
  }

  if (order.paymentStatus === "PAID") {
    return NextResponse.json({ ok: true, alreadyPaid: true });
  }

  const payload = JSON.stringify({
    eventId: `evt_sim_${order.paymentReference}`,
    orderNumber: order.orderNumber,
    paymentReference: order.paymentReference,
  });
  const sig = signSimulatedWebhook(payload);

  // Dispatch through the exact same webhook route to exercise signature verification & idempotency
  const origin = process.env.APP_URL || req.nextUrl.origin;
  const webhookRes = await fetch(`${origin}/api/webhooks/stripe`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-luxe-sim-signature": sig,
    },
    body: payload,
  });

  if (!webhookRes.ok) {
    const errText = await webhookRes.text();
    return NextResponse.json({ error: errText || "Webhook confirmation failed" }, { status: 500 });
  }

  // Clear guest cart after confirmed simulated payment
  const cookieStore = await cookies();
  const guestId = cookieStore.get(GUEST_CART_COOKIE_NAME)?.value;
  if (guestId) {
    const cart = await prisma.cart.findUnique({ where: { guestId } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
  }

  return NextResponse.json({ ok: true });
}

