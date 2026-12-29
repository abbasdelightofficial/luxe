import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { getCurrentUser } from "@/lib/auth";
import {
  getActiveCart,
  getActiveCurrencies,
  getSelectedCurrency,
  getWishlistProductIds,
} from "@/lib/store-data";

export async function StorefrontShell({ children }: { children: React.ReactNode }) {
  const [currencies, selectedCurrency, { items }, wishlistIds, user] = await Promise.all([
    getActiveCurrencies(),
    getSelectedCurrency(),
    getActiveCart(),
    getWishlistProductIds(),
    getCurrentUser(),
  ]);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader
        currencies={currencies}
        selectedCurrency={selectedCurrency}
        cartItems={items}
        wishlistCount={wishlistIds.length}
        user={user ? { fullName: user.fullName, role: user.role } : null}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

