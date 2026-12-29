import Link from "next/link";
import { StorefrontShell } from "@/components/storefront-shell";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/editorial-motion";
import { prisma } from "@/lib/prisma";
import { getFilterFacets, mapProductToCard, productCardInclude } from "@/lib/queries";
import { getSelectedCurrency, getWishlistProductIds } from "@/lib/store-data";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function CatalogueView({
  categorySlug,
  searchParams,
}: {
  categorySlug?: string;
  searchParams: {
    q?: string;
    texture?: string;
    density?: string;
    lace?: string;
    colour?: string;
    length?: string;
    ready?: string;
    sort?: string;
  };
}) {
  const [currency, wishlistIds, facets] = await Promise.all([
    getSelectedCurrency(),
    getWishlistProductIds(),
    getFilterFacets(),
  ]);

  const activeCategory = categorySlug
    ? facets.categories.find((c) => c.slug === categorySlug) ?? null
    : null;

  const variantFilter: Prisma.ProductVariantWhereInput = { isActive: true };
  if (searchParams.texture) variantFilter.texture = searchParams.texture;
  if (searchParams.density) variantFilter.density = searchParams.density;
  if (searchParams.lace) variantFilter.laceType = searchParams.lace;
  if (searchParams.colour) variantFilter.colour = searchParams.colour;
  if (searchParams.length) variantFilter.lengthInches = Number(searchParams.length);
  if (searchParams.ready === "1") {
    variantFilter.fulfillmentType = "READY_TO_SHIP";
    variantFilter.stockQty = { gt: 0 };
  }

  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
    ...(activeCategory ? { categoryId: activeCategory.id } : {}),
    ...(searchParams.q
      ? {
          OR: [
            { name: { contains: searchParams.q, mode: "insensitive" } },
            { subtitle: { contains: searchParams.q, mode: "insensitive" } },
            { hairOrigin: { contains: searchParams.q, mode: "insensitive" } },
            { laceDetails: { contains: searchParams.q, mode: "insensitive" } },
          ],
        }
      : {}),
    variants: { some: variantFilter },
  };

  const productsRaw = await prisma.product.findMany({
    where,
    include: productCardInclude,
    orderBy: searchParams.sort === "newest" ? { createdAt: "desc" } : { isFeatured: "desc" },
  });

  let products = productsRaw.map(mapProductToCard);
  if (searchParams.sort === "price_asc") {
    products = [...products].sort((a, b) => a.minPriceMinor - b.minPriceMinor);
  } else if (searchParams.sort === "price_desc") {
    products = [...products].sort((a, b) => b.minPriceMinor - a.minPriceMinor);
  }

  const wishlistSet = new Set(wishlistIds);
  const basePath = activeCategory ? `/shop/${activeCategory.slug}` : "/shop";

  const hasFilters = Boolean(
    searchParams.q ||
      searchParams.texture ||
      searchParams.density ||
      searchParams.lace ||
      searchParams.colour ||
      searchParams.length ||
      searchParams.ready === "1"
  );

  return (
    <StorefrontShell>
      <div className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
            {activeCategory ? "Curated Collection" : "Full Atelier Catalogue"}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
            {activeCategory ? activeCategory.name : "All Wigs & Hair Extensions"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4C443C]">
            {activeCategory
              ? activeCategory.description
              : "Filter by texture, length, lace type, density, colour, or 24-hour ready-to-ship availability. Click the scale icon on any card to compare specs side-by-side."}
          </p>

          {/* Category pill strip */}
          <div className="mt-7 flex flex-wrap gap-2">
            <Link
              href="/shop"
              className={`rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition ${
                !activeCategory
                  ? "border-[#181615] bg-[#181615] text-[#FAF8F5]"
                  : "border-[#D8CEC0] bg-white text-[#4C443C] hover:border-[#181615]"
              }`}
            >
              All Units
            </Link>
            {facets.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop/${cat.slug}`}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition ${
                  activeCategory?.id === cat.id
                    ? "border-[#181615] bg-[#181615] text-[#FAF8F5]"
                    : "border-[#D8CEC0] bg-white text-[#4C443C] hover:border-[#181615]"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Bar */}
        <form
          method="get"
          action={basePath}
          className="grid grid-cols-2 gap-3 border border-[#E2D9CD] bg-white p-4 sm:grid-cols-3 lg:grid-cols-7"
        >
          <input
            type="search"
            name="q"
            defaultValue={searchParams.q ?? ""}
            placeholder="Keyword..."
            aria-label="Search keyword"
            className="col-span-2 border border-[#DDD3C5] bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#8A6B44] sm:col-span-1"
          />

          <select
            name="texture"
            defaultValue={searchParams.texture ?? ""}
            aria-label="Filter by texture"
            className="border border-[#DDD3C5] bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#8A6B44]"
          >
            <option value="">All Textures</option>
            {facets.textures.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            name="length"
            defaultValue={searchParams.length ?? ""}
            aria-label="Filter by length"
            className="border border-[#DDD3C5] bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#8A6B44]"
          >
            <option value="">All Lengths</option>
            {facets.lengths.map((len) => (
              <option key={len} value={len}>{len}&quot;</option>
            ))}
          </select>

          <select
            name="density"
            defaultValue={searchParams.density ?? ""}
            aria-label="Filter by density"
            className="border border-[#DDD3C5] bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#8A6B44]"
          >
            <option value="">All Densities</option>
            {facets.densities.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            name="colour"
            defaultValue={searchParams.colour ?? ""}
            aria-label="Filter by colour"
            className="border border-[#DDD3C5] bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#8A6B44]"
          >
            <option value="">All Colours</option>
            {facets.colours.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            name="sort"
            defaultValue={searchParams.sort ?? "featured"}
            aria-label="Sort products"
            className="border border-[#DDD3C5] bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#8A6B44]"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 bg-[#181615] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition hover:bg-[#2E2723]"
            >
              Apply
            </button>
            {hasFilters && (
              <Link
                href={basePath}
                className="border border-[#DDD3C5] px-3 py-2 text-[11px] font-medium text-[#5F564D] hover:text-[#181615]"
              >
                Reset
              </Link>
            )}
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F564D]">
          <p>
            Showing <strong className="text-[#181615]">{products.length}</strong>{" "}
            {products.length === 1 ? "unit" : "units"} · Prices shown in{" "}
            <strong className="text-[#181615]">{currency.code}</strong>
          </p>
          <Link
            href={`${basePath}?ready=1`}
            className={`underline underline-offset-4 hover:text-[#181615] ${
              searchParams.ready === "1" ? "font-semibold text-[#8A6B44]" : ""
            }`}
          >
            Filter Ready to Ship Only
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="mt-14 border border-[#E2D9CD] bg-white px-6 py-16 text-center">
            <p className="font-serif text-2xl text-[#181615]">No units match those filters</p>
            <p className="mt-2 text-sm text-[#5F564D]">
              Try clearing one or more specification filters to view more pieces.
            </p>
            <Link
              href={basePath}
              className="mt-6 inline-block bg-[#181615] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F5]"
            >
              Clear All Filters
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, idx) => (
              <Reveal key={product.id} delayMs={Math.min(idx * 55, 220)}>
                <ProductCard
                  product={product}
                  currency={currency}
                  initialWishlisted={wishlistSet.has(product.id)}
                />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

