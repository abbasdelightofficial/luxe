"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Scale, Star } from "lucide-react";
import type { CurrencyConfig } from "@/lib/currency";
import { formatBasePrice } from "@/lib/currency";
import { toggleWishlistAction } from "@/actions/store";
import { useCompare } from "./compare-context";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  categoryName: string;
  imageUrl: string;
  minPriceMinor: number;
  maxPriceMinor: number;
  compareAtMinMinor: number | null;
  hasReadyToShip: boolean;
  isBestseller: boolean;
  colours: Array<{ label: string; hex: string }>;
  laceSummary: string;
  avgRating: number | null;
  reviewCount: number;
}

export function ProductCard({
  product,
  currency,
  initialWishlisted = false,
}: {
  product: ProductCardData;
  currency: CurrencyConfig;
  initialWishlisted?: boolean;
}) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [isPending, startTransition] = useTransition();
  const compare = useCompare();
  const isCompared = compare.has(product.id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    startTransition(async () => {
      const res = await toggleWishlistAction(product.id);
      if (res.error === "SIGN_IN_REQUIRED") {
        router.push("/login?next=/wishlist");
        return;
      }
      if (res.ok) setWishlisted(Boolean(res.saved));
    });
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    compare.toggle({
      id: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.imageUrl,
    });
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#E2D9CD]/70 bg-[#EDE6DC] transition-colors duration-300 group-hover:border-[#B89B72]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            width={600}
            height={800}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#181615]/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <span className="pointer-events-none absolute right-3 bottom-3 left-3 translate-y-2 bg-[#FAF8F5]/95 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[#181615] opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            Select Length &amp; Specs
          </span>
        </Link>

        {/* Top-left editorial badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {product.hasReadyToShip && (
            <span className="bg-[#FAF8F5]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#181615] backdrop-blur-sm">
              Ready to Ship
            </span>
          )}
          {product.isBestseller && (
            <span className="bg-[#181615]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E6D5B8]">
              Bestseller
            </span>
          )}
        </div>

        {/* Top-right action icons */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            disabled={isPending}
            onClick={handleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF8F5]/95 text-[#181615] shadow-sm transition hover:bg-white"
          >
            <Heart
              className={`h-4 w-4 ${wishlisted ? "fill-[#8A6B44] text-[#8A6B44]" : ""}`}
              strokeWidth={1.75}
            />
          </button>
          <button
            type="button"
            onClick={handleCompare}
            aria-label={isCompared ? "Remove from compare" : "Compare specifications"}
            className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
              isCompared
                ? "bg-[#181615] text-[#FAF8F5]"
                : "bg-[#FAF8F5]/95 text-[#181615] hover:bg-white"
            }`}
          >
            <Scale className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] text-[#7D6951]">
          <span>{product.categoryName}</span>
          {product.avgRating !== null && (
            <span className="inline-flex items-center gap-1 text-[#4C443C]">
              <Star className="h-3 w-3 fill-[#8A6B44] text-[#8A6B44]" />
              <span className="tabular-nums">{product.avgRating.toFixed(1)}</span>
              <span className="text-[#8E8275]">({product.reviewCount})</span>
            </span>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1 font-serif text-xl leading-snug text-[#181615] transition hover:text-[#8A6B44]"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-1 text-xs text-[#5F564D]">{product.laceSummary}</p>

        {/* Colour swatches + price */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tabular-nums text-[#181615]">
              {product.minPriceMinor === product.maxPriceMinor
                ? formatBasePrice(product.minPriceMinor, currency)
                : `From ${formatBasePrice(product.minPriceMinor, currency)}`}
            </span>
            {product.compareAtMinMinor && product.compareAtMinMinor > product.minPriceMinor && (
              <span className="text-xs tabular-nums text-[#8E8275] line-through">
                {formatBasePrice(product.compareAtMinMinor, currency)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1" aria-label="Available colours">
            {product.colours.slice(0, 4).map((c) => (
              <span
                key={c.label}
                title={c.label}
                className="h-3 w-3 rounded-full border border-[#C9BFAF]"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

