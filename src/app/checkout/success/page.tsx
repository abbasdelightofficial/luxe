import { notFound } from "next/navigation";
import { StorefrontShell } from "@/components/storefront-shell";
import { CheckoutSuccessClient } from "@/components/checkout-success-client";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; sim?: string }>;
}) {
  const { order: orderNumber, sim } = await searchParams;
  if (!orderNumber) notFound();

  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) notFound();

  const currency = await prisma.currencyRate.findUnique({
    where: { code: order.currencyCode },
  });

  return (
    <StorefrontShell>
      <CheckoutSuccessClient
        orderNumber={order.orderNumber}
        simRef={sim ?? null}
        initialPaid={order.paymentStatus === "PAID"}
        totalFormatted={formatMinor(order.chargedTotalMinor, {
          code: order.currencyCode,
          minorUnitDigits: currency?.minorUnitDigits ?? 2,
        })}
        deliveryWindow={order.estimatedDeliveryWindow}
        dutyMode={order.dutyMode}
      />
    </StorefrontShell>
  );
}

