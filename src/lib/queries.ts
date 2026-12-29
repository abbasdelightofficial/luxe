import { prisma } from "./prisma";
import type { ProductCardData } from "@/components/product-card";
import type { Prisma } from "@prisma/client";

export const productCardInclude = {
  category: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" as const }, take: 1 },
  variants: { where: { isActive: true }, orderBy: { priceMinor: "asc" as const } },
  reviews: { where: { status: "APPROVED" as const }, select: { rating: true } },
} satisfies Prisma.ProductInclude;

type RawProductWithCard = Prisma.ProductGetPayload<{ include: typeof productCardInclude }>;

export function mapProductToCard(p: RawProductWithCard): ProductCardData {
  const prices = p.variants.map((v) => v.priceMinor);
  const compareAtPrices = p.variants
    .map((v) => v.compareAtPriceMinor)
    .filter((x): x is number => typeof x === "number");

  const colourMap = new Map<string, string>();
  for (const v of p.variants) {
    if (!colourMap.has(v.colour)) colourMap.set(v.colour, v.colourHex);
  }

  const reviewCount = p.reviews.length;
  const avgRating =
    reviewCount > 0
      ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : null;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    subtitle: p.subtitle,
    categoryName: p.category.name,
    imageUrl: p.images[0]?.url ?? "/images/wig-deep-curl.jpg",
    minPriceMinor: prices.length > 0 ? Math.min(...prices) : 0,
    maxPriceMinor: prices.length > 0 ? Math.max(...prices) : 0,
    compareAtMinMinor: compareAtPrices.length > 0 ? Math.min(...compareAtPrices) : null,
    hasReadyToShip: p.variants.some((v) => v.fulfillmentType === "READY_TO_SHIP" && v.stockQty > 0),
    isBestseller: p.isBestseller,
    colours: Array.from(colourMap.entries()).map(([label, hex]) => ({ label, hex })),
    laceSummary: p.laceDetails,
    avgRating,
    reviewCount,
  };
}

export async function getFilterFacets() {
  const [categories, variants] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.productVariant.findMany({
      where: { isActive: true, product: { status: "ACTIVE" } },
      select: { texture: true, density: true, laceType: true, colour: true, lengthInches: true },
    }),
  ]);

  return {
    categories,
    textures: Array.from(new Set(variants.map((v) => v.texture))).sort(),
    densities: Array.from(new Set(variants.map((v) => v.density))).sort(),
    laceTypes: Array.from(new Set(variants.map((v) => v.laceType))).sort(),
    colours: Array.from(new Set(variants.map((v) => v.colour))).sort(),
    lengths: Array.from(new Set(variants.map((v) => v.lengthInches))).sort((a, b) => a - b),
  };
}

