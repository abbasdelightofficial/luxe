import Link from "next/link";
import { Heart, LogOut, MapPin, Package } from "lucide-react";
import { StorefrontShell } from "@/components/storefront-shell";
import { StatusBadge } from "@/components/ui/badges";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/actions/store";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await requireUser();
  const [orders, addressCount, wishlistCount, currencies] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.address.count({ where: { userId: user.id } }),
    prisma.wishlistItem.count({ where: { userId: user.id } }),
    prisma.currencyRate.findMany(),
  ]);
  const digitMap = new Map(currencies.map((c) => [c.code, c.minorUnitDigits]));

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2D9CD] pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
              Client Account
            </p>
            <h1 className="mt-2 font-serif text-4xl font-light text-[#181615]">
              Welcome back, {user.fullName}
            </h1>
            <p className="mt-1 text-xs text-[#5F564D]">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 border border-[#D8CEC0] bg-white px-4 py-2 text-xs font-medium uppercase tracking-wider text-[#4C443C] hover:border-[#181615]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link href="/account/orders" className="border border-[#E2D9CD] bg-white p-6 transition hover:border-[#8A6B44]">
            <Package className="h-5 w-5 text-[#8A6B44]" />
            <p className="mt-3 font-serif text-3xl tabular-nums">{orders.length}</p>
            <p className="text-xs uppercase tracking-wider text-[#5F564D]">Recent Orders</p>
          </Link>
          <Link href="/account/addresses" className="border border-[#E2D9CD] bg-white p-6 transition hover:border-[#8A6B44]">
            <MapPin className="h-5 w-5 text-[#8A6B44]" />
            <p className="mt-3 font-serif text-3xl tabular-nums">{addressCount}</p>
            <p className="text-xs uppercase tracking-wider text-[#5F564D]">Saved Addresses</p>
          </Link>
          <Link href="/wishlist" className="border border-[#E2D9CD] bg-white p-6 transition hover:border-[#8A6B44]">
            <Heart className="h-5 w-5 text-[#8A6B44]" />
            <p className="mt-3 font-serif text-3xl tabular-nums">{wishlistCount}</p>
            <p className="text-xs uppercase tracking-wider text-[#5F564D]">Saved Wishlist</p>
          </Link>
        </div>

        <div className="mt-10 border border-[#E2D9CD] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Recent Order History</h2>
            <Link href="/account/orders" className="text-xs font-semibold uppercase tracking-wider text-[#8A6B44] underline">
              View All
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-[#5F564D]">No orders placed yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#EAE1D5]">
              {orders.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-medium tabular-nums text-[#181615]">{o.orderNumber}</p>
                    <p className="text-xs text-[#5F564D]">{formatShortDate(o.createdAt)} · {o.shippingMethodLabel}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={o.fulfillmentStatus} />
                    <span className="font-serif text-xl tabular-nums">
                      {formatMinor(o.chargedTotalMinor, { code: o.currencyCode, minorUnitDigits: digitMap.get(o.currencyCode) ?? 2 })}
                    </span>
                    <Link
                      href={`/track-order?order=${encodeURIComponent(o.orderNumber)}`}
                      className="text-xs font-semibold underline underline-offset-4"
                    >
                      Track
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </StorefrontShell>
  );
}

