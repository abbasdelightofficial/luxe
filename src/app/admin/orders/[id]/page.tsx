import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { OrderFulfillmentForm } from "@/components/admin/order-fulfillment-form";
import { StatusBadge } from "@/components/ui/badges";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, statusEvents: { orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();

  const currency = await prisma.currencyRate.findUnique({ where: { code: order.currencyCode } });
  const addr = order.shippingAddressJson as {
    fullName?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    countryCode?: string;
  };

  return (
    <AdminShell
      title={`Order ${order.orderNumber}`}
      subtitle={`Placed ${formatShortDate(order.createdAt)} · ${order.email}`}
      actions={<Link href="/admin/orders" className="text-xs underline">← All Orders</Link>}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <div className="border border-[#E2D9CD] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE1D5] pb-4">
              <div className="flex items-center gap-3">
                <StatusBadge status={order.fulfillmentStatus} />
                <span className="text-xs text-[#5F564D]">Payment: <strong>{order.paymentStatus}</strong></span>
                <span className="text-xs text-[#5F564D]">Duty: <strong>{order.dutyMode}</strong></span>
              </div>
              <p className="font-serif text-3xl tabular-nums">
                {formatMinor(order.chargedTotalMinor, {
                  code: order.currencyCode,
                  minorUnitDigits: currency?.minorUnitDigits ?? 2,
                })}
              </p>
            </div>

            <ul className="mt-4 divide-y divide-[#EAE1D5]">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3 text-xs">
                  <img src={item.imageUrl} alt={item.productName} className="h-16 w-12 object-cover bg-[#EDE6DC]" />
                  <div className="flex-1">
                    <p className="font-serif text-lg text-[#181615]">{item.productName}</p>
                    <p className="text-[#5F564D]">{item.sku} · {item.variantSummary}</p>
                    <p className="text-[#7D6951]">Qty {item.quantity}</p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatMinor(item.lineTotalChargedMinor, {
                      code: order.currencyCode,
                      minorUnitDigits: currency?.minorUnitDigits ?? 2,
                    })}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EAE1D5] pt-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#7D6951]">Shipping Address</p>
                <p className="mt-1">{addr.fullName} · {addr.phone}</p>
                <p>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>
                <p>{addr.city}{addr.state ? `, ${addr.state}` : ""} {addr.postalCode}</p>
                <p className="font-semibold">{addr.countryCode}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#7D6951]">Immutable Financial Snapshot</p>
                <p className="mt-1 tabular-nums">USD Base Total: ${(order.baseTotalMinor / 100).toFixed(2)}</p>
                <p className="tabular-nums">FX Rate Locked: {order.exchangeRate}</p>
                <p>Provider: {order.paymentProvider}</p>
                {order.couponCode && <p>Coupon: {order.couponCode}</p>}
              </div>
            </div>
          </div>

          <div className="border border-[#E2D9CD] bg-white p-6">
            <h2 className="font-serif text-2xl">Order Timeline</h2>
            <ol className="mt-4 space-y-3 border-l-2 border-[#E2D9CD] pl-4 text-sm">
              {order.statusEvents.map((ev) => (
                <li key={ev.id}>
                  <p className="font-medium text-[#181615]">{ev.title}</p>
                  {ev.note && <p className="text-xs text-[#5F564D]">{ev.note}</p>}
                  <p className="text-[11px] text-[#8E8275]">{formatShortDate(ev.createdAt)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="xl:col-span-4">
          <OrderFulfillmentForm
            orderId={order.id}
            initialStatus={order.fulfillmentStatus}
            initialCarrier={order.carrier ?? "DHL Express"}
            initialTrackingNumber={order.trackingNumber ?? ""}
            initialTrackingUrl={order.trackingUrl ?? ""}
            initialNote={order.internalNote ?? ""}
          />
        </div>
      </div>
    </AdminShell>
  );
}

