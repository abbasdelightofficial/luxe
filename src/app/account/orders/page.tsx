import Link from "next/link";
import { StorefrontShell } from "@/components/storefront-shell";
import { StatusBadge } from "@/components/ui/badges";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountOrdersPage() {
  const user = await requireUser();
  const [orders, currencies] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.currencyRate.findMany(),
  ]);
  const digitMap = new Map(currencies.map((c) => [c.code, c.minorUnitDigits]));

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href="/account" className="text-xs uppercase tracking-wider text-[#7D6951] hover:text-[#181615]">
          ← Back to Account
        </Link>
        <h1 className="mt-2 font-serif text-4xl font-light text-[#181615]">Order History</h1>
        <div className="mt-8 space-y-5">
          {orders.length === 0 ? (
            <p className="border border-[#E2D9CD] bg-white p-8 text-sm text-[#5F564D]">
              You have not placed any orders yet.
            </p>
          ) : (
            orders.map((o) => (
              <article key={o.id} className="border border-[#E2D9CD] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE1D5] pb-4">
                  <div>
                    <p className="font-serif text-2xl tabular-nums">{o.orderNumber}</p>
                    <p className="text-xs text-[#5F564D]">
                      {formatShortDate(o.createdAt)} · {o.dutyMode} · {o.shippingMethodLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={o.fulfillmentStatus} />
                    <span className="font-serif text-2xl tabular-nums">
                      {formatMinor(o.chargedTotalMinor, { code: o.currencyCode, minorUnitDigits: digitMap.get(o.currencyCode) ?? 2 })}
                    </span>
                    <Link
                      href={`/track-order?order=${encodeURIComponent(o.orderNumber)}`}
                      className="bg-[#181615] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#FAF8F5]"
                    >
                      Track
                    </Link>
                  </div>
                </div>
                <ul className="mt-4 divide-y divide-[#EAE1D5]">
                  {o.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-4 py-3 text-xs">
                      <img src={item.imageUrl} alt={item.productName} className="h-14 w-11 object-cover bg-[#EDE6DC]" />
                      <div className="flex-1">
                        <Link href={`/products/${item.productSlug}`} className="font-serif text-base hover:underline">
                          {item.productName}
                        </Link>
                        <p className="text-[#5F564D]">{item.variantSummary} · Qty {item.quantity}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </article>
            ))
          )}
        </div>
      </div>
    </StorefrontShell>
  );
}

