"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getActiveCart, getSelectedCurrency } from "@/lib/store-data";
import { computeOrderTotals } from "@/lib/pricing";
import { convertBaseMinorToCurrency } from "@/lib/currency";
import { formatDeliveryWindow } from "@/lib/shipping";
import { createPaymentSession } from "@/lib/payments";
import { generateOrderNumber } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validators";

export async function placeOrderAction(input: unknown) {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please complete all required checkout fields." };
  }

  const [{ cartId, items }, currency, user] = await Promise.all([
    getActiveCart(),
    getSelectedCurrency(),
    getCurrentUser(),
  ]);

  if (!user) {
    return { error: "Please sign in or create an account before completing your order." };
  }

  if (!cartId || items.length === 0) {
    return { error: "Your shopping bag is empty." };
  }

  // Re-verify stock on every item before creating order
  for (const item of items) {
    if (item.stockQty < item.quantity) {
      return {
        error: `Only ${item.stockQty} left for ${item.productName} (${item.lengthInches}" ${item.capSize}). Please update your bag.`,
      };
    }
  }

  const shippingRate = await prisma.shippingRate.findUnique({
    where: { id: parsed.data.shippingRateId },
    include: { zone: true },
  });
  if (!shippingRate || !shippingRate.isActive) {
    return { error: "Selected shipping option is unavailable for this destination." };
  }

  const couponCodeClean = parsed.data.couponCode?.trim().toUpperCase() || "";
  const coupon = couponCodeClean
    ? await prisma.coupon.findUnique({ where: { code: couponCodeClean } })
    : null;

  const totals = computeOrderTotals({
    lines: items.map((i) => ({
      quantity: i.quantity,
      unitPriceBaseMinor: i.priceMinor,
      weightGrams: i.weightGrams,
    })),
    coupon,
    shippingRate,
    currency,
  });

  if (couponCodeClean && (!coupon || totals.couponError)) {
    return { error: totals.couponError ?? "Promo code could not be applied." };
  }

  const billingAddress = parsed.data.billingSameAsShipping
    ? parsed.data.shippingAddress
    : parsed.data.billingAddress ?? parsed.data.shippingAddress;

  // High-AOV fraud review signal: billing and shipping country mismatch
  const riskFlag =
    billingAddress.countryCode !== parsed.data.shippingAddress.countryCode
      ? "COUNTRY_MISMATCH"
      : totals.baseTotalMinor >= 120000
        ? "HIGH_VALUE_REVIEW"
        : null;

  const orderNumber = generateOrderNumber();
  const deliveryWindow = formatDeliveryWindow(
    shippingRate.minBusinessDays,
    shippingRate.maxBusinessDays
  );

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: user.id,
      email: parsed.data.email,
      customerName: parsed.data.shippingAddress.fullName,
      customerPhone: parsed.data.shippingAddress.phone,
      currencyCode: currency.code,
      exchangeRate: currency.rateFromBase,
      baseCurrencyCode: "USD",
      baseSubtotalMinor: totals.baseSubtotalMinor,
      baseDiscountMinor: totals.baseDiscountMinor,
      baseShippingMinor: totals.baseShippingMinor,
      baseTaxMinor: totals.baseTaxMinor,
      baseTotalMinor: totals.baseTotalMinor,
      chargedSubtotalMinor: totals.chargedSubtotalMinor,
      chargedDiscountMinor: totals.chargedDiscountMinor,
      chargedShippingMinor: totals.chargedShippingMinor,
      chargedTaxMinor: totals.chargedTaxMinor,
      chargedTotalMinor: totals.chargedTotalMinor,
      shippingAddressJson: parsed.data.shippingAddress,
      billingAddressJson: billingAddress,
      shippingRateId: shippingRate.id,
      shippingMethodLabel: shippingRate.label,
      carrier: shippingRate.carrier,
      dutyMode: shippingRate.dutyMode,
      estimatedDeliveryWindow: deliveryWindow,
      paymentStatus: "PENDING",
      fulfillmentStatus: "AWAITING_PAYMENT",
      hygienePolicyAccepted: true,
      riskFlag,
      customerNote: parsed.data.customerNote || null,
      couponId: coupon && totals.baseDiscountMinor > 0 ? coupon.id : null,
      couponCode: coupon && totals.baseDiscountMinor > 0 ? coupon.code : null,
      items: {
        create: items.map((item) => {
          const unitCharged = convertBaseMinorToCurrency(item.priceMinor, currency);
          return {
            variantId: item.variantId,
            productName: item.productName,
            productSlug: item.productSlug,
            imageUrl: item.imageUrl,
            sku: item.sku,
            variantSummary: `${item.lengthInches}" · ${item.texture} · ${item.colour} · ${item.density} · ${item.capSize}`,
            quantity: item.quantity,
            unitPriceBaseMinor: item.priceMinor,
            unitPriceChargedMinor: unitCharged,
            lineTotalBaseMinor: item.priceMinor * item.quantity,
            lineTotalChargedMinor: unitCharged * item.quantity,
            fulfillmentType: item.fulfillmentType,
            processingDays: item.processingDays,
          };
        }),
      },
      statusEvents: {
        create: {
          status: "AWAITING_PAYMENT",
          title: "Order initiated",
          note: "Awaiting verified payment confirmation.",
        },
      },
    },
  });

  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const payment = await createPaymentSession({
    orderId: order.id,
    orderNumber: order.orderNumber,
    email: order.email,
    currencyCode: currency.code,
    chargedTotalMinor: totals.chargedTotalMinor,
    lineItems: [
      ...items.map((item) => ({
        name: `${item.productName} (${item.lengthInches}" ${item.capSize})`,
        unitAmountMinor: convertBaseMinorToCurrency(item.priceMinor, currency),
        quantity: item.quantity,
      })),
      ...(totals.chargedShippingMinor > 0
        ? [
            {
              name: `${shippingRate.label} (${shippingRate.dutyMode})`,
              unitAmountMinor: totals.chargedShippingMinor,
              quantity: 1,
            },
          ]
        : []),
    ],
    appUrl,
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentProvider: payment.provider,
      paymentReference: payment.reference,
    },
  });

  return {
    ok: true,
    orderNumber: order.orderNumber,
    redirectUrl: payment.redirectUrl,
    provider: payment.provider,
  };
}

