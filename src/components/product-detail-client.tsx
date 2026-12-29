"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  Heart,
  Ruler,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import type { CurrencyConfig } from "@/lib/currency";
import { formatBasePrice } from "@/lib/currency";
import { addToCartAction, toggleWishlistAction } from "@/actions/store";
import { useCompare } from "./compare-context";

export interface VariantDTO {
  id: string;
  sku: string;
  lengthInches: number;
  texture: string;
  colour: string;
  colourHex: string;
  density: string;
  laceType: string;
  capSize: string;
  priceMinor: number;
  compareAtPriceMinor: number | null;
  stockQty: number;
  fulfillmentType: "READY_TO_SHIP" | "MADE_TO_ORDER";
  processingDays: number;
}

export interface ProductDetailDTO {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  categoryName: string;
  categorySlug: string;
  hairOrigin: string;
  hairGrade: string;
  laceDetails: string;
  hairlineDetails: string;
  longevityEstimate: string;
  careInstructions: string;
  images: Array<{ id: string; url: string; altText: string }>;
  variants: VariantDTO[];
  avgRating: number | null;
  reviewCount: number;
}

export function ProductDetailClient({
  product,
  currency,
  initialWishlisted,
}: {
  product: ProductDetailDTO;
  currency: CurrencyConfig;
  initialWishlisted: boolean;
}) {
  const router = useRouter();
  const compare = useCompare();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((v) => v.stockQty > 0)?.id ?? product.variants[0]?.id ?? ""
  );
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"specs" | "care" | "shipping">("specs");
  const [isPending, startTransition] = useTransition();
  const guideRef = useRef<HTMLDialogElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = guideRef.current;
    if (!el) return;
    if (guideOpen && !el.open) el.showModal();
    if (!guideOpen && el.open) el.close();
  }, [guideOpen]);

  useEffect(() => {
    const el = lightboxRef.current;
    if (!el) return;
    if (lightboxOpen && !el.open) el.showModal();
    if (!lightboxOpen && el.open) el.close();
  }, [lightboxOpen]);

  const selected = useMemo(
    () => product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0],
    [product.variants, selectedVariantId]
  );

  // Extract distinct selectable attributes so users can visually pick specs
  const lengths = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.lengthInches))).sort((a, b) => a - b),
    [product.variants]
  );
  const densities = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.density))),
    [product.variants]
  );
  const capSizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.capSize))),
    [product.variants]
  );
  const colours = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of product.variants) map.set(v.colour, v.colourHex);
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [product.variants]);

  const selectByAttribute = (patch: Partial<Pick<VariantDTO, "lengthInches" | "density" | "capSize" | "colour">>) => {
    if (!selected) return;
    const desired = {
      lengthInches: patch.lengthInches ?? selected.lengthInches,
      density: patch.density ?? selected.density,
      capSize: patch.capSize ?? selected.capSize,
      colour: patch.colour ?? selected.colour,
    };
    const exact = product.variants.find(
      (v) =>
        v.lengthInches === desired.lengthInches &&
        v.density === desired.density &&
        v.capSize === desired.capSize &&
        v.colour === desired.colour
    );
    if (exact) {
      setSelectedVariantId(exact.id);
      return;
    }
    // Gracefully jump to the closest valid SKU matching the clicked attribute
    const key = Object.keys(patch)[0] as keyof typeof patch;
    const fallback = product.variants.find((v) => v[key] === patch[key]);
    if (fallback) setSelectedVariantId(fallback.id);
  };

  const handleAddToBag = () => {
    if (!selected || selected.stockQty < 1) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await addToCartAction(selected.id, 1);
      if (res.error) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({
        type: "ok",
        text: `Added ${product.name} (${selected.lengthInches}" · ${selected.capSize}) to your bag.`,
      });
      router.refresh();
      window.dispatchEvent(new CustomEvent("luxe:open-cart"));
    });
  };

  const handleWishlist = () => {
    startTransition(async () => {
      const res = await toggleWishlistAction(product.id);
      if (res.error === "SIGN_IN_REQUIRED") {
        router.push(`/login?next=/products/${product.slug}`);
        return;
      }
      if (res.ok) setWishlisted(Boolean(res.saved));
    });
  };

  const mainImage = product.images[activeImageIdx] ?? product.images[0];
  const isCompared = compare.has(product.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 text-xs text-[#7D6951]">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-[#181615]">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={`/shop/${product.categorySlug}`} className="hover:text-[#181615]">{product.categoryName}</Link></li>
          <li aria-hidden="true">/</li>
          <li className="text-[#181615]" aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Editorial Gallery */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[3/4] overflow-hidden border border-[#E2D9CD] bg-[#EDE6DC]">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Zoom product photograph"
              className="group block h-full w-full cursor-zoom-in"
            >
              <img
                src={mainImage?.url ?? "/images/wig-deep-curl.jpg"}
                alt={mainImage?.altText ?? product.name}
                fetchPriority="high"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            </button>
            {selected?.fulfillmentType === "READY_TO_SHIP" && selected.stockQty > 0 && (
              <span className="luxe-glass-card absolute top-4 left-4 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#181615]">
                Ready to Ship · 24h Dispatch
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-24 w-20 overflow-hidden border transition ${
                    idx === activeImageIdx
                      ? "border-[#181615] ring-1 ring-[#181615]"
                      : "border-[#E2D9CD] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={img.url} alt={img.altText} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Variant Configurator */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6B44]">
              {product.categoryName}
            </p>
            {product.avgRating !== null && (
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-xs text-[#4C443C] hover:text-[#181615]"
              >
                <Star className="h-3.5 w-3.5 fill-[#8A6B44] text-[#8A6B44]" />
                <strong className="tabular-nums">{product.avgRating.toFixed(1)}</strong>
                <span>({product.reviewCount} reviews)</span>
              </a>
            )}
          </div>

          <h1 className="mt-2 font-serif text-4xl font-light leading-tight text-[#181615] sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4C443C]">{product.subtitle}</p>

          {selected && (
            <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-[#E2D9CD] py-4">
              <span className="font-serif text-4xl tabular-nums text-[#181615]">
                {formatBasePrice(selected.priceMinor, currency)}
              </span>
              {selected.compareAtPriceMinor && selected.compareAtPriceMinor > selected.priceMinor && (
                <span className="text-base tabular-nums text-[#8E8275] line-through">
                  {formatBasePrice(selected.compareAtPriceMinor, currency)}
                </span>
              )}
              <span className="ml-auto text-[11px] font-medium uppercase tracking-[0.12em] text-[#5F564D]">
                SKU: <span className="tabular-nums text-[#181615]">{selected.sku}</span>
              </span>
            </div>
          )}

          {/* Availability & lead time indicator */}
          {selected && (
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
              {selected.stockQty === 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6E8E7] px-3 py-1 font-medium text-[#7D2B27]">
                  Currently Sold Out
                </span>
              ) : selected.fulfillmentType === "READY_TO_SHIP" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4EFE8] px-3 py-1 font-medium text-[#1F4A35]">
                  <Check className="h-3.5 w-3.5" />
                  In Stock ({selected.stockQty} available) · Ships in {selected.processingDays} business day
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4EEE1] px-3 py-1 font-medium text-[#7A511D]">
                  <Clock className="h-3.5 w-3.5" />
                  Made to Order · {selected.processingDays} business days finishing
                </span>
              )}
            </div>
          )}

          {/* Interactive Spec Pickers */}
          {selected && (
            <div className="mt-7 space-y-6">
              {/* Colour */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4C443C]">
                  Colour: <span className="font-normal text-[#181615]">{selected.colour}</span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {colours.map((c) => {
                    const active = selected.colour === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => selectByAttribute({ colour: c.name })}
                        className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs transition ${
                          active
                            ? "border-[#181615] bg-[#181615] text-[#FAF8F5]"
                            : "border-[#D8CEC0] bg-white text-[#181615] hover:border-[#8A6B44]"
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/50"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Length */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4C443C]">
                    Length: <span className="font-normal text-[#181615]">{selected.lengthInches}&quot; (stretched)</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs text-[#8A6B44] underline underline-offset-4 hover:text-[#181615]"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    Size &amp; Length Guide
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {lengths.map((len) => {
                    const active = selected.lengthInches === len;
                    return (
                      <button
                        key={len}
                        type="button"
                        onClick={() => selectByAttribute({ lengthInches: len })}
                        className={`min-w-14 border px-4 py-2 text-xs font-medium tabular-nums transition ${
                          active
                            ? "border-[#181615] bg-[#181615] text-[#FAF8F5]"
                            : "border-[#D8CEC0] bg-white text-[#181615] hover:border-[#8A6B44]"
                        }`}
                      >
                        {len}&quot;
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Density */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4C443C]">
                  Density: <span className="font-normal text-[#181615]">{selected.density}</span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {densities.map((d) => {
                    const active = selected.density === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => selectByAttribute({ density: d })}
                        className={`border px-4 py-2 text-xs font-medium transition ${
                          active
                            ? "border-[#181615] bg-[#181615] text-[#FAF8F5]"
                            : "border-[#D8CEC0] bg-white text-[#181615] hover:border-[#8A6B44]"
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cap Size */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4C443C]">
                  Cap Size: <span className="font-normal text-[#181615]">{selected.capSize}</span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {capSizes.map((size) => {
                    const active = selected.capSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => selectByAttribute({ capSize: size })}
                        className={`border px-4 py-2 text-xs font-medium transition ${
                          active
                            ? "border-[#181615] bg-[#181615] text-[#FAF8F5]"
                            : "border-[#D8CEC0] bg-white text-[#181615] hover:border-[#8A6B44]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Direct SKU Configuration Matrix hint */}
              <div className="border border-[#E2D9CD] bg-[#F3EDE4]/70 p-3.5 text-xs text-[#4C443C]">
                <p className="font-medium text-[#181615]">
                  Selected Configuration: {selected.lengthInches}&quot; · {selected.texture} · {selected.colour} · {selected.density} · {selected.laceType} · {selected.capSize}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={isPending || !selected || selected.stockQty < 1}
              onClick={handleAddToBag}
              className="luxe-btn-sheen inline-flex flex-1 items-center justify-center gap-2.5 bg-[#181615] px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F5] transition hover:bg-[#2C2520] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShoppingBag className="h-4 w-4" />
              {selected?.stockQty === 0
                ? "Out of Stock"
                : isPending
                  ? "Adding..."
                  : `Add to Bag — ${selected ? formatBasePrice(selected.priceMinor, currency) : ""}`}
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="inline-flex items-center justify-center gap-2 border border-[#D8CEC0] bg-white px-5 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#181615] transition hover:border-[#181615]"
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-[#8A6B44] text-[#8A6B44]" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() =>
                compare.toggle({
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  imageUrl: product.images[0]?.url ?? "/images/wig-deep-curl.jpg",
                })
              }
              aria-label="Compare specifications"
              className={`inline-flex items-center justify-center gap-2 border px-5 py-4 text-xs font-medium uppercase tracking-[0.14em] transition ${
                isCompared
                  ? "border-[#181615] bg-[#181615] text-[#FAF8F5]"
                  : "border-[#D8CEC0] bg-white text-[#181615] hover:border-[#181615]"
              }`}
            >
              <Scale className="h-4 w-4" />
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-4 flex flex-wrap items-center justify-between gap-2 border px-4 py-3 text-xs ${
                feedback.type === "ok"
                  ? "border-[#BED8C8] bg-[#E8F0EC] text-[#1F4A35]"
                  : "border-[#E4C6C4] bg-[#F6E8E7] text-[#7D2B27]"
              }`}
            >
              <span>{feedback.text}</span>
              {feedback.type === "ok" && (
                <Link href="/checkout" className="font-semibold underline underline-offset-4">
                  Proceed to Checkout
                </Link>
              )}
            </div>
          )}

          {/* Reassurance Row */}
          <div className="mt-7 grid grid-cols-1 gap-3 border-t border-[#E2D9CD] pt-6 text-xs text-[#4C443C] sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#8A6B44]" />
              <span>DHL Express Worldwide</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#8A6B44]" />
              <span>14-Day Hygiene Seal Exchange</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#8A6B44]" />
              <span>{product.longevityEstimate}</span>
            </div>
          </div>

          {/* Interactive Details Tabs */}
          <div className="mt-10">
            <div className="flex gap-6 border-b border-[#E2D9CD]" role="tablist">
              {[
                { key: "specs", label: "Specifications" },
                { key: "care", label: "Care Guide" },
                { key: "shipping", label: "Shipping & Duties" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.key}
                  onClick={() => setActiveTab(t.key as typeof activeTab)}
                  className={`border-b-2 pb-3 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                    activeTab === t.key
                      ? "border-[#181615] text-[#181615]"
                      : "border-transparent text-[#7D7267] hover:text-[#181615]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="py-5 text-sm leading-relaxed text-[#4C443C]">
              {activeTab === "specs" && (
                <div>
                  <p className="mb-4">{product.description}</p>
                  <dl className="grid grid-cols-1 gap-3 border-t border-[#EAE1D5] pt-4 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="uppercase tracking-wider text-[#7D6951]">Hair Origin</dt>
                      <dd className="mt-0.5 font-medium text-[#181615]">{product.hairOrigin}</dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wider text-[#7D6951]">Hair Grade</dt>
                      <dd className="mt-0.5 font-medium text-[#181615]">{product.hairGrade}</dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wider text-[#7D6951]">Lace Construction</dt>
                      <dd className="mt-0.5 font-medium text-[#181615]">{product.laceDetails}</dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wider text-[#7D6951]">Hairline Finishing</dt>
                      <dd className="mt-0.5 font-medium text-[#181615]">{product.hairlineDetails}</dd>
                    </div>
                  </dl>
                </div>
              )}

              {activeTab === "care" && <p>{product.careInstructions}</p>}

              {activeTab === "shipping" && (
                <div className="space-y-2.5">
                  <p>
                    <strong>DDP (Duties Included):</strong> United States, United Kingdom, Canada,
                    and European Union orders ship via DHL Express with import duties settled upfront.
                  </p>
                  <p>
                    <strong>DDU (Duties on Delivery):</strong> Nigeria, West Africa, and Rest of
                    World shipments are dispatched fully tracked via DHL Express; local customs may
                    collect import tax upon arrival.
                  </p>
                  <p>
                    Ready-to-ship units leave within 1 business day. Made-to-order specifications
                    are custom finished in 4–7 business days before courier transit.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image Zoom Lightbox Native <dialog> */}
      <dialog
        ref={lightboxRef}
        onClose={() => setLightboxOpen(false)}
        onClick={(e) => {
          if (e.target === lightboxRef.current) setLightboxOpen(false);
        }}
        aria-label="Enlarged product image"
        className="mx-auto my-auto max-h-[92vh] w-[92vw] max-w-3xl border border-[#E2D9CD] bg-[#181615] p-2 shadow-2xl"
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close zoomed image"
            className="absolute top-3 right-3 z-10 rounded-full bg-[#FAF8F5]/95 p-2 text-[#181615] shadow"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={mainImage?.url ?? "/images/wig-deep-curl.jpg"}
            alt={mainImage?.altText ?? product.name}
            className="max-h-[86vh] w-full object-contain"
          />
        </div>
      </dialog>

      {/* Sizing & Length Guide Native <dialog> */}
      <dialog
        ref={guideRef}
        onClose={() => setGuideOpen(false)}
        onClick={(e) => {
          if (e.target === guideRef.current) setGuideOpen(false);
        }}
        aria-labelledby="sizing-guide-title"
        className="mx-auto my-auto w-[92vw] max-w-xl border border-[#E2D9CD] bg-[#FAF8F5] p-6 text-[#181615] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E2D9CD] pb-3">
          <h2 id="sizing-guide-title" className="font-serif text-2xl font-normal">
            Cap Size &amp; Curl Length Guide
          </h2>
          <button
            type="button"
            onClick={() => setGuideOpen(false)}
            aria-label="Close sizing guide"
            className="p-1 text-[#5F564D] hover:text-[#181615]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 space-y-4 text-sm text-[#4C443C]">
          <p>Measure circumference around your hairline, behind the ears, and along the nape:</p>
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8CEC0] text-[#7D6951] uppercase tracking-wider">
                <th className="py-2">Size</th>
                <th className="py-2">Circumference</th>
                <th className="py-2">Ear-to-Ear</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE1D5]">
              <tr><td className="py-2 font-medium text-[#181615]">Small</td><td className="py-2 tabular-nums">21&quot; – 21.5&quot;</td><td className="py-2 tabular-nums">11.5&quot;</td></tr>
              <tr><td className="py-2 font-medium text-[#181615]">Medium (Standard)</td><td className="py-2 tabular-nums">22&quot; – 22.5&quot;</td><td className="py-2 tabular-nums">12.5&quot;</td></tr>
              <tr><td className="py-2 font-medium text-[#181615]">Large</td><td className="py-2 tabular-nums">23&quot; – 23.5&quot;</td><td className="py-2 tabular-nums">13.5&quot;</td></tr>
            </tbody>
          </table>
          <p className="rounded bg-[#F3EDE4] p-3 text-xs">
            <strong>Length note:</strong> Wavy and curly units are always measured{" "}
            <em>pulled straight</em>. Deep Curl units appear 2–3 inches shorter when dry and coiled.
          </p>
        </div>
      </dialog>
    </div>
  );
}

