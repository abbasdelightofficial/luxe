import { StorefrontShell } from "@/components/storefront-shell";
import { CartPageClient } from "@/components/cart-page-client";
import { getActiveCart, getSelectedCurrency } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const [{ items }, currency] = await Promise.all([getActiveCart(), getSelectedCurrency()]);
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
          LUXE TRESSES Bag
        </p>
        <h1 className="mt-2 mb-8 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
          Shopping Bag
        </h1>
        <CartPageClient items={items} currency={currency} />
      </div>
    </StorefrontShell>
  );
}

