import { notFound } from "next/navigation";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront-shell";
import { ProductDetailClient } from "@/components/product-detail-client";
import { ProductCard } from "@/components/product-card";
import { ReviewForm } from "@/components/review-form";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { mapProductToCard, productCardInclude } from "@/lib/queries";
import { getSelectedCurrency, getWishlistProductIds } from "@/lib/store-data";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, subtitle: true },
  });
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.subtitle,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, currency, wishlistIds, user] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: [{ lengthInches: "asc" }, { priceMinor: "asc" }] },
        reviews: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "desc" },
          include: { user: { select: { fullName: true } } },
        },
      },
    }),
    getSelectedCurrency(),
    getWishlistProductIds(),
    getCurrentUser(),
  ]);

  if (!product || product.status === "ARCHIVED") notFound();

  const relatedRaw = await prisma.product.findMany({
    where: { status: "ACTIVE", id: { not: product.id } },
    include: productCardInclude,
    take: 4,
  });

  const reviewCount = product.reviews.length;
  const avgRating =
    reviewCount > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.subtitle,
    image: product.images[0]?.url,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: (Math.min(...product.variants.map((v) => v.priceMinor)) / 100).toFixed(2),
      highPrice: (Math.max(...product.variants.map((v) => v.priceMinor)) / 100).toFixed(2),
      availability: product.variants.some((v) => v.stockQty > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    ...(avgRating !== null
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating.toFixed(1),
            reviewCount,
          },
        }
      : {}),
  };

  return (
    <StorefrontShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductDetailClient
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          subtitle: product.subtitle,
          description: product.description,
          categoryName: product.category.name,
          categorySlug: product.category.slug,
          hairOrigin: product.hairOrigin,
          hairGrade: product.hairGrade,
          laceDetails: product.laceDetails,
          hairlineDetails: product.hairlineDetails,
          longevityEstimate: product.longevityEstimate,
          careInstructions: product.careInstructions,
          images: product.images,
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            lengthInches: v.lengthInches,
            texture: v.texture,
            colour: v.colour,
            colourHex: v.colourHex,
            density: v.density,
            laceType: v.laceType,
            capSize: v.capSize,
            priceMinor: v.priceMinor,
            compareAtPriceMinor: v.compareAtPriceMinor,
            stockQty: v.stockQty,
            fulfillmentType: v.fulfillmentType,
            processingDays: v.processingDays,
          })),
          avgRating,
          reviewCount,
        }}
        currency={currency}
        initialWishlisted={wishlistIds.includes(product.id)}
      />

      {/* Verified Reviews Section */}
      <section id="reviews" className="border-t border-[#E2D9CD] bg-[#F3EDE4]/55">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-3xl font-light text-[#181615]">
              Client Reviews ({reviewCount})
            </h2>
            {product.reviews.length === 0 ? (
              <p className="mt-4 text-sm text-[#5F564D]">
                No approved reviews yet for this piece. Be the first client to share your experience.
              </p>
            ) : (
              <div className="mt-6 space-y-5">
                {product.reviews.map((r) => (
                  <article key={r.id} className="border border-[#E2D9CD] bg-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#8A6B44]">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#7D7267]">{formatShortDate(r.createdAt)}</span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl text-[#181615]">{r.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4C443C]">{r.comment}</p>
                    <p className="mt-3 text-xs text-[#5F564D]">
                      <strong className="text-[#181615]">{r.user.fullName}</strong>
                      {r.isVerifiedPurchase && (
                        <span className="ml-2 font-medium text-[#2F5D46]">· Verified Purchase</span>
                      )}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            {user ? (
              <ReviewForm productId={product.id} />
            ) : (
              <div className="border border-[#E2D9CD] bg-white p-6">
                <h3 className="font-serif text-2xl text-[#181615]">Share Your Review</h3>
                <p className="mt-2 text-sm text-[#5F564D]">
                  Sign in to post feedback and earn a Verified Purchase badge automatically.
                </p>
                <Link
                  href={`/login?next=/products/${product.slug}`}
                  className="mt-5 inline-block bg-[#181615] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
                >
                  Sign In to Review
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Units */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-light text-[#181615]">You May Also Love</h2>
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {relatedRaw.map((p) => (
            <ProductCard
              key={p.id}
              product={mapProductToCard(p)}
              currency={currency}
              initialWishlisted={wishlistIds.includes(p.id)}
            />
          ))}
        </div>
      </section>
    </StorefrontShell>
  );
}

