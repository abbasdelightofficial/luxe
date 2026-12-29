import Link from "next/link";
import { CheckCircle2, ExternalLink, Package, Search, Truck } from "lucide-react";
import { StorefrontShell } from "@/components/storefront-shell";
import { StatusBadge } from "@/components/ui/badges";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const MILESTONES = ["PAID", "PROCESSING", "QUALITY_CHECK", "SHIPPED", "DELIVERED"];

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; email?: string }>;
}) {
  const [{ order: orderParam, email: emailParam }, user] = await Promise.all([
    searchParams,
    getCurrentUser(),
  ]);

  const cleanOrder = orderParam?.trim().toUpperCase() || "";
  const cleanEmail = emailParam?.trim().toLowerCase() || "";

  let matchedOrder = null;
  let lookupError: string | null = null;

  if (cleanOrder) {
    const order = await prisma.order.findUnique({
      where: { orderNumber: cleanOrder },
      include: {
        items: true,
        statusEvents: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!order) {
      lookupError = `No order found matching "${cleanOrder}".`;
    } else if (
      user?.role === "ADMIN" ||
      (user && order.userId === user.id) ||
      (cleanEmail && order.email.toLowerCase() === cleanEmail)
    ) {
      matchedOrder = order;
    } else if (!cleanEmail) {
      lookupError = "Enter the email address used at checkout to verify ownership.";
    } else {
      lookupError = "Order number and email do not match our records.";
    }
  }

  const currency = matchedOrder
    ? await prisma.currencyRate.findUnique({ where: { code: matchedOrder.currencyCode } })
    : null;

  const currentIdx = matchedOrder
    ? MILESTONES.indexOf(matchedOrder.fulfillmentStatus)
    : -1;

  return (
    <StorefrontShell>
      <div className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
            Live Fulfilment Status
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
            Track Your Order
          </h1>
          <p className="mt-3 text-sm text-[#4C443C]">
            Enter your LUXE TRESSES order reference and email address to view live atelier inspection
            and international courier milestones.
          </p>

          <form
            method="get"
            action="/track-order"
            className="mx-auto mt-8 grid max-w-2xl grid-cols-1 gap-3 border border-[#E2D9CD] bg-white p-4 sm:grid-cols-12"
          >
            <input
              type="text"
              name="order"
              required
              defaultValue={cleanOrder}
              placeholder="LT-2026-1002"
              aria-label="Order number"
              className="border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm uppercase outline-none focus:border-[#8A6B44] sm:col-span-4"
            />
            <input
              type="email"
              name="email"
              defaultValue={cleanEmail || user?.email || ""}
              placeholder="Email used at checkout"
              aria-label="Checkout email"
              className="border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44] sm:col-span-5"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-[#181615] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#2E2723] sm:col-span-3"
            >
              <Search className="h-3.5 w-3.5" />
              Track
            </button>
          </form>
          <p className="mt-3 text-[11px] text-[#7D6951]">
            Demo lookup: <strong>LT-2026-1002</strong> with <strong>maya.bennett@example.com</strong>
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        {lookupError && (
          <div className="border border-[#E4C6C4] bg-[#F6E8E7] p-5 text-center text-sm text-[#7D2B27]">
            {lookupError}
          </div>
        )}

        {matchedOrder && (
          <div className="space-y-8 border border-[#E2D9CD] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAE1D5] pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#7D6951]">Order Reference</p>
                <h2 className="mt-1 font-serif text-3xl tabular-nums text-[#181615]">
                  {matchedOrder.orderNumber}
                </h2>
                <p className="mt-1 text-xs text-[#5F564D]">
                  Placed {formatShortDate(matchedOrder.createdAt)} ·{" "}
                  {matchedOrder.shippingMethodLabel} ({matchedOrder.dutyMode})
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={matchedOrder.fulfillmentStatus} />
                <span className="font-serif text-2xl tabular-nums text-[#181615]">
                  {formatMinor(matchedOrder.chargedTotalMinor, {
                    code: matchedOrder.currencyCode,
                    minorUnitDigits: currency?.minorUnitDigits ?? 2,
                  })}
                </span>
              </div>
            </div>

            {/* Visual Milestone Stepper */}
            {currentIdx >= 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {MILESTONES.map((step, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div
                      key={step}
                      className={`border p-3 text-center text-[11px] ${
                        done
                          ? "border-[#181615] bg-[#181615] text-[#FAF8F5]"
                          : "border-[#E2D9CD] bg-[#FAF8F5] text-[#8E8275]"
                      }`}
                    >
                      <CheckCircle2 className={`mx-auto mb-1 h-4 w-4 ${done ? "text-[#C9AE86]" : "text-[#CFC6BA]"}`} />
                      <span className="font-medium capitalize">{step.replace(/_/g, " ").toLowerCase()}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tracking Number Box */}
            {matchedOrder.trackingNumber && (
              <div className="flex flex-wrap items-center justify-between gap-4 border border-[#BED8C8] bg-[#E8F0EC]/70 p-4 text-sm">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-[#1F4A35]" />
                  <div>
                    <p className="font-semibold text-[#181615]">
                      {matchedOrder.carrier || "Courier"} Tracking
                    </p>
                    <p className="text-xs tabular-nums text-[#4C443C]">{matchedOrder.trackingNumber}</p>
                  </div>
                </div>
                {matchedOrder.trackingUrl && (
                  <a
                    href={matchedOrder.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#1F4A35] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
                  >
                    Open Carrier Portal
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}

            {/* Items */}
            <div>
              <h3 className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#7D6951]">
                <Package className="h-4 w-4" />
                Units in This Order
              </h3>
              <ul className="mt-3 divide-y divide-[#EAE1D5]">
                {matchedOrder.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 py-3">
                    <img src={item.imageUrl} alt={item.productName} className="h-16 w-12 object-cover bg-[#EDE6DC]" />
                    <div className="flex-1">
                      <Link href={`/products/${item.productSlug}`} className="font-serif text-lg hover:underline">
                        {item.productName}
                      </Link>
                      <p className="text-xs text-[#5F564D]">{item.variantSummary} · Qty {item.quantity}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Event Log */}
            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#7D6951]">
                Status Timeline
              </h3>
              <ol className="mt-3 space-y-3 border-l-2 border-[#E2D9CD] pl-4">
                {matchedOrder.statusEvents.map((ev) => (
                  <li key={ev.id} className="text-sm">
                    <p className="font-medium text-[#181615]">{ev.title}</p>
                    {ev.note && <p className="text-xs text-[#5F564D]">{ev.note}</p>}
                    <p className="text-[11px] text-[#8E8275]">{formatShortDate(ev.createdAt)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

