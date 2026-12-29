"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import type { CurrencyConfig } from "@/lib/currency";
import { convertBaseMinorToCurrency, formatMinor } from "@/lib/currency";
import type { HydratedCartItem } from "@/lib/store-data";
import { removeCartItemAction, updateCartItemAction } from "@/actions/store";

export function CartPageClient({
  items,
  currency,
}: {
  items: HydratedCartItem[];
  currency: CurrencyConfig;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  const subtotalBase = items.reduce((sum, i) => sum + i.priceMinor * i.quantity, 0);
  const subtotalCharged = convertBaseMinorToCurrency(subtotalBase, currency);

  const handleQty = (id: string, qty: number) => {
    setBusyId(id);
    startTransition(async () => {
      await updateCartItemAction(id, qty);
      setBusyId(null);
      router.refresh();
    });
  };

  if (items.length === 0) {
    return (
      <div className="border border-[#E2D9CD] bg-white px-6 py-20 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-[#B89B72]" strokeWidth={1.3} />
        <h2 className="mt-4 font-serif text-3xl font-light">Your shopping bag is empty</h2>
        <p className="mt-2 text-sm text-[#5F564D]">
          Discover raw HD lace frontals, glueless closures, and double-drawn bundles.
        </p>
        <Link
          href="/shop"
          className="luxe-btn-sheen mt-7 inline-block bg-[#181615] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5]"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <ul className="divide-y divide-[#E2D9CD] border border-[#E2D9CD] bg-white">
          {items.map((item) => {
            const lineCharged = convertBaseMinorToCurrency(item.priceMinor * item.quantity, currency);
            const unitCharged = convertBaseMinorToCurrency(item.priceMinor, currency);
            const disabled = isPending && busyId === item.id;
            return (
              <li key={item.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="h-28 w-24 shrink-0 overflow-hidden bg-[#EDE6DC]"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex-1">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="font-serif text-2xl leading-tight text-[#181615] hover:text-[#8A6B44]"
                  >
                    {item.productName}
                  </Link>
                  <p className="mt-1 text-xs text-[#5F564D]">
                    {item.lengthInches}&quot; · {item.texture} · {item.colour} · {item.density} · {item.capSize}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#7D6951]">
                    SKU {item.sku} ·{" "}
                    {item.fulfillmentType === "READY_TO_SHIP"
                      ? "Ready to ship (24h)"
                      : `Made to order (${item.processingDays} business days)`}
                  </p>
                  <p className="mt-2 text-xs font-medium tabular-nums text-[#4C443C]">
                    Unit price: {formatMinor(unitCharged, currency)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className="font-serif text-2xl tabular-nums text-[#181615]">
                    {formatMinor(lineCharged, currency)}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center border border-[#D8CEC0]">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => handleQty(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="px-2.5 py-1.5 hover:bg-[#F3EDE4]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={disabled || item.quantity >= item.stockQty}
                        onClick={() => handleQty(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="px-2.5 py-1.5 hover:bg-[#F3EDE4] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setBusyId(item.id);
                        startTransition(async () => {
                          await removeCartItemAction(item.id);
                          setBusyId(null);
                          router.refresh();
                        });
                      }}
                      aria-label={`Remove ${item.productName}`}
                      className="p-1.5 text-[#7D7267] hover:text-[#8E2F2C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="lg:col-span-4">
        <div className="border border-[#E2D9CD] bg-white p-6">
          <h2 className="font-serif text-2xl text-[#181615]">Order Summary</h2>
          <dl className="mt-5 space-y-3 border-b border-[#EAE1D5] pb-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#5F564D]">Subtotal ({currency.code})</dt>
              <dd className="font-medium tabular-nums">{formatMinor(subtotalCharged, currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5F564D]">International Shipping</dt>
              <dd className="text-xs text-[#7D6951]">Calculated at checkout</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5F564D]">Promo Code</dt>
              <dd className="text-xs text-[#7D6951]">Enter at checkout</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-[#5F564D]">
            Try promo code <strong className="text-[#181615]">WELCOME10</strong> for 10% off or{" "}
            <strong className="text-[#181615]">ATELIER50</strong> on orders over $450 USD equivalent.
          </p>
          <Link
            href="/checkout"
            className="luxe-btn-sheen mt-6 block w-full bg-[#181615] py-4 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F5] transition hover:bg-[#2E2723]"
          >
            Proceed to Secure Checkout
          </Link>
          <Link
            href="/shop"
            className="mt-3 block w-full border border-[#D8CEC0] py-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#181615] hover:border-[#181615]"
          >
            Continue Shopping
          </Link>
        </div>
      </aside>
    </div>
  );
}

