"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import type { CurrencyConfig } from "@/lib/currency";
import { formatBasePrice } from "@/lib/currency";
import type { HydratedCartItem } from "@/lib/store-data";
import { setCurrencyAction } from "@/actions/store";
import { CartDrawer } from "./cart-drawer";

interface HeaderProps {
  currencies: CurrencyConfig[];
  selectedCurrency: CurrencyConfig;
  cartItems: HydratedCartItem[];
  wishlistCount: number;
  user: { fullName: string; role: "CUSTOMER" | "ADMIN" } | null;
}

const NAV_LINKS = [
  { href: "/shop", label: "Shop All" },
  { href: "/shop/hd-lace-frontals", label: "HD Frontals" },
  { href: "/shop/closure-wigs", label: "Closures" },
  { href: "/shop/ready-to-ship", label: "Ready to Ship" },
  { href: "/shop/hair-bundles", label: "Bundles" },
  { href: "/guides/sizing-and-care", label: "Fit & Care" },
  { href: "/track-order", label: "Track Order" },
];

export function SiteHeader({
  currencies,
  selectedCurrency,
  cartItems,
  wishlistCount,
  user,
}: HeaderProps) {
  const router = useRouter();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    Array<{ id: string; name: string; slug: string; category: string; imageUrl: string; minPriceMinor: number }>
  >([]);
  const [isPending, startTransition] = useTransition();
  const searchDialogRef = useRef<HTMLDialogElement>(null);

  const bagCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const openCart = () => setCartOpen(true);
    window.addEventListener("luxe:open-cart", openCart);
    return () => window.removeEventListener("luxe:open-cart", openCart);
  }, []);

  useEffect(() => {
    const el = searchDialogRef.current;
    if (!el) return;
    if (searchOpen && !el.open) el.showModal();
    if (!searchOpen && el.open) el.close();
  }, [searchOpen]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
        if (res.ok) {
          const data = (await res.json()) as { results: typeof searchResults };
          setSearchResults(data.results);
        }
      } catch {
        // ignore transient errors
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleCurrencyChange = (code: string) => {
    startTransition(async () => {
      await setCurrencyAction(code);
      router.refresh();
    });
  };

  return (
    <>
      {/* Top international assurance banner */}
      <div className="bg-[#181615] px-4 py-2 text-center text-[11px] tracking-[0.14em] text-[#EAE1D5] uppercase">
        Worldwide DHL Express Shipping · Duties Included (DDP) to US, UK &amp; EU · Complimentary over{" "}
        {formatBasePrice(45000, selectedCurrency)}
      </div>

      <header className="sticky top-0 z-30 border-b border-[#E2D9CD] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile menu + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md p-2 text-[#181615] hover:bg-[#EAE1D5] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex flex-col leading-none">
              <span className="font-serif text-2xl font-medium tracking-[0.12em] text-[#181615]">
                LUXE TRESSES
              </span>
              <span className="text-[9px] uppercase tracking-[0.34em] text-[#8A6B44]">
                Atelier Hair House
              </span>
            </Link>
          </div>

          {/* Center: Primary desktop navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs font-medium uppercase tracking-[0.12em] text-[#4C443C] transition hover:text-[#181615]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: Currency, Search, Account/Admin, Wishlist, Bag */}
          <div className="flex items-center gap-2 sm:gap-3">
            <label className="hidden items-center gap-1 rounded-full border border-[#DDD3C5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#4C443C] sm:inline-flex">
              <Globe className="h-3.5 w-3.5 text-[#8A6B44]" />
              <span className="sr-only">Select currency</span>
              <select
                value={selectedCurrency.code}
                disabled={isPending}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                aria-label="Display and checkout currency"
                className="cursor-pointer bg-transparent pr-1 text-[11px] font-semibold outline-none"
              >
                {currencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search wigs and extensions"
              className="rounded-full p-2 text-[#181615] transition hover:bg-[#EAE1D5]"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative hidden rounded-full p-2 text-[#181615] transition hover:bg-[#EAE1D5] sm:inline-flex"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8A6B44] px-1 text-[10px] font-semibold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? "My account" : "Sign in"}
              className="rounded-full p-2 text-[#181615] transition hover:bg-[#EAE1D5]"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag (${bagCount} items)`}
              className="relative inline-flex items-center gap-1.5 rounded-full bg-[#181615] px-3.5 py-2 text-xs font-medium text-[#FAF8F5] transition hover:bg-[#2E2723]"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
              <span className="tabular-nums">{bagCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation slide-over */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#181615]/45 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex h-full w-80 max-w-[85vw] flex-col bg-[#FAF8F5] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2D9CD] pb-4">
              <span className="font-serif text-xl tracking-[0.12em]">LUXE TRESSES</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 text-[#5F564D]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium uppercase tracking-[0.14em] text-[#181615]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium uppercase tracking-[0.14em] text-[#5F564D]"
              >
                Wishlist ({wishlistCount})
              </Link>
              <Link
                href={user ? "/account" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium uppercase tracking-[0.14em] text-[#8A6B44]"
              >
                {user ? "My Account" : "Sign In"}
              </Link>
            </nav>
            <div className="mt-auto border-t border-[#E2D9CD] pt-4">
              <label className="flex items-center justify-between text-xs uppercase tracking-wider text-[#5F564D]">
                <span>Currency</span>
                <select
                  value={selectedCurrency.code}
                  onChange={(e) => handleCurrencyChange(e.target.value)}
                  className="border border-[#D8CEC0] bg-white px-2 py-1 text-xs font-medium text-[#181615]"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Live Search Modal (<dialog>) */}
      <dialog
        ref={searchDialogRef}
        onClose={() => setSearchOpen(false)}
        onClick={(e) => {
          if (e.target === searchDialogRef.current) setSearchOpen(false);
        }}
        aria-labelledby="search-modal-title"
        className="mx-auto mt-20 w-[92vw] max-w-2xl border border-[#E2D9CD] bg-[#FAF8F5] p-6 text-[#181615] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E2D9CD] pb-3">
          <h2 id="search-modal-title" className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5F564D]">
            Search Collection
          </h2>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1 text-[#5F564D] hover:text-[#181615]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearchOpen(false);
            router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
          }}
          className="mt-4 flex items-center gap-3 border-b-2 border-[#181615] pb-2"
        >
          <Search className="h-5 w-5 text-[#8A6B44]" />
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search deep curl, HD frontal, honey blonde, bob..."
            className="w-full bg-transparent font-serif text-xl outline-none placeholder:text-[#9A8F83]"
          />
          <button
            type="submit"
            className="bg-[#181615] px-4 py-2 text-[11px] font-medium uppercase tracking-widest text-[#FAF8F5]"
          >
            Go
          </button>
        </form>

        {searchResults.length > 0 ? (
          <ul className="mt-5 divide-y divide-[#E2D9CD]">
            {searchResults.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/products/${item.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-4 py-3 transition hover:bg-[#F3EDE4]/70"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-14 w-11 object-cover bg-[#EAE1D5]"
                  />
                  <div className="flex-1">
                    <p className="font-serif text-lg leading-tight">{item.name}</p>
                    <p className="text-xs text-[#5F564D]">{item.category}</p>
                  </div>
                  <span className="text-sm tabular-nums text-[#181615]">
                    From {formatBasePrice(item.minPriceMinor, selectedCurrency)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : searchQuery.trim().length >= 2 ? (
          <p className="mt-5 text-sm text-[#5F564D]">
            No instant matches for &ldquo;{searchQuery}&rdquo;. Press Enter to browse all filters.
          </p>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2">
            {["Deep Curl", "Body Wave", "HD Frontal", "Honey Blonde", "Blunt Bob", "Bundles"].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSearchQuery(tag)}
                className="rounded-full border border-[#D8CEC0] bg-white px-3 py-1 text-xs text-[#4C443C] hover:border-[#181615]"
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </dialog>

      <CartDrawer
        items={cartItems}
        currency={selectedCurrency}
        open={cartOpen}
        onClose={() => setCartOpen(false)}
      />
    </>
  );
}

