"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import type { CurrencyConfig } from "@/lib/currency";
import { convertBaseMinorToCurrency, formatMinor } from "@/lib/currency";
import type { HydratedCartItem } from "@/lib/store-data";
import { removeCartItemAction, updateCartItemAction } from "@/actions/store";

const FREE_SHIPPING_THRESHOLD_BASE = 45000; // $450 USD

export function CartDrawer({
  items,
  currency,
  open,
  onClose,
}: {
  items: HydratedCartItem[];
  currency: CurrencyConfig;
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  const subtotalBase = items.reduce((sum, i) => sum + i.priceMinor * i.quantity, 0);
  const subtotalCharged = convertBaseMinorToCurrency(subtotalBase, currency);
  const remainingBase = Math.max(0, FREE_SHIPPING_THRESHOLD_BASE - subtotalBase);
  const progressPct = Math.min(100, Math.round((subtotalBase / FREE_SHIPPING_THRESHOLD_BASE) * 100));
  const hasMadeToOrder = items.some((i) => i.fulfillmentType === "MADE_TO_ORDER");

  const handleQty = (id: string, qty: number) => {
    setBusyId(id);
    startTransition(async () => {
      await updateCartItemAction(id, qty);
      setBusyId(null);
    });
  };

  const handleRemove = (id: string) => {
    setBusyId(id);
    startTransition(async () => {
      await removeCartItemAction(id);
      setBusyId(null);
    });
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="cart-drawer-title"
      className="luxe-drawer fixed inset-y-0 right-0 m-0 ml-auto h-dvh max-h-dvh w-full max-w-md border-l border-[#E2D9CD] bg-[#FAF8F5] p-0 text-[#181615] shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#E2D9CD] px-6 py-5">
          <div>
            <h2 id="cart-drawer-title" className="font-serif text-2xl font-normal">
              Shopping Bag
            </h2>
            <p className="text-xs text-[#5F564D]">
              {items.reduce((sum, i) => sum + i.quantity, 0)} item(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="rounded-full p-2 text-[#5F564D] transition hover:bg-[#EAE1D5] hover:text-[#181615]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="border-b border-[#E2D9CD] bg-[#F3EDE4] px-6 py-3">
          <p className="text-xs text-[#4C443C]">
            {remainingBase === 0 ? (
              <span className="font-medium text-[#264E3B]">
                Complimentary DHL Express shipping unlocked for eligible zones.
              </span>
            ) : (
              <>
                Add{" "}
                <strong className="tabular-nums text-[#181615]">
                  {formatMinor(convertBaseMinorToCurrency(remainingBase, currency), currency)}
                </strong>{" "}
                more for complimentary international express delivery.
              </>
            )}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#DFD4C4]">
            <div
              className="h-full bg-[#8A6B44] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Bag items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-3 h-10 w-10 text-[#B8AEA2]" strokeWidth={1.25} />
              <p className="font-serif text-xl">Your bag is currently empty</p>
              <p className="mt-1 max-w-xs text-sm text-[#5F564D]">
                Explore raw HD frontals, glueless closure wigs, and double-drawn bundles.
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="mt-6 inline-flex items-center justify-center bg-[#181615] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F5] transition hover:bg-[#2E2723]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => {
                const lineCharged = convertBaseMinorToCurrency(item.priceMinor * item.quantity, currency);
                const disabled = isPending && busyId === item.id;
                return (
                  <li
                    key={item.id}
                    className="flex gap-4 border-b border-[#E2D9CD] pb-5 last:border-b-0"
                  >
                    <Link
                      href={`/products/${item.productSlug}`}
                      onClick={onClose}
                      className="h-24 w-20 shrink-0 overflow-hidden bg-[#EAE1D5]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/products/${item.productSlug}`}
                            onClick={onClose}
                            className="font-serif text-base leading-tight text-[#181615] hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-1 text-xs text-[#5F564D]">
                            {item.lengthInches}&quot; · {item.density} · {item.colour} · {item.capSize}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#7D6951]">
                            {item.fulfillmentType === "READY_TO_SHIP"
                              ? "Ready to ship (24h dispatch)"
                              : `Made to order (${item.processingDays} business days)`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemove(item.id)}
                          disabled={disabled}
                          aria-label={`Remove ${item.productName}`}
                          className="p-1 text-[#7D7267] hover:text-[#8E2F2C]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#D8CEC0] bg-white">
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => handleQty(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="px-2.5 py-1 text-[#4C443C] hover:bg-[#F3EDE4] disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={disabled || item.quantity >= item.stockQty}
                            onClick={() => handleQty(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="px-2.5 py-1 text-[#4C443C] hover:bg-[#F3EDE4] disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-medium tabular-nums text-[#181615]">
                          {formatMinor(lineCharged, currency)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer actions */}
        {items.length > 0 && (
          <div className="border-t border-[#E2D9CD] bg-white px-6 py-5">
            {hasMadeToOrder && (
              <p className="mb-3 rounded bg-[#F4EEE1] px-3 py-2 text-[11px] text-[#7A511D]">
                Your bag includes a made-to-order unit. Processing lead time is shown at checkout before courier transit.
              </p>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.14em] text-[#5F564D]">
                Subtotal ({currency.code})
              </span>
              <span className="font-serif text-2xl tabular-nums text-[#181615]">
                {formatMinor(subtotalCharged, currency)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#5F564D]">
              Shipping &amp; DDP/DDU duties calculated accurately at checkout.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={onClose}
                className="flex items-center justify-center border border-[#181615] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#181615] transition hover:bg-[#F3EDE4]"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="flex items-center justify-center bg-[#181615] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F5] transition hover:bg-[#2E2723]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

