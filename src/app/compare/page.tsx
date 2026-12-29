import Link from "next/link";
import { StorefrontShell } from "@/components/storefront-shell";
import { prisma } from "@/lib/prisma";
import { getSelectedCurrency } from "@/lib/store-data";
import { formatBasePrice } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ slugs?: string }>;
}) {
  const [{ slugs }, currency] = await Promise.all([searchParams, getSelectedCurrency()]);
  const requestedSlugs = (slugs ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      ...(requestedSlugs.length > 0 ? { slug: { in: requestedSlugs } } : { isFeatured: true }),
    },
    take: 3,
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { where: { isActive: true }, orderBy: { priceMinor: "asc" } },
    },
  });

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
          Side-by-Side Specification Matrix
        </p>
        <h1 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
          Compare Luxury Units
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5F564D]">
          Evaluate origin, lace construction, lengths, densities, and lead times directly before
          you purchase. Click the scale icon on any product card to customize this table.
        </p>

        <div
          tabIndex={0}
          role="region"
          aria-label="Product specification comparison table"
          className="table-wrapper mt-10 border border-[#E2D9CD] bg-white"
        >
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70">
                <th className="w-48 px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#7D6951]">
                  Specification
                </th>
                {products.map((p) => (
                  <th key={p.id} className="px-5 py-4 align-top">
                    <Link href={`/products/${p.slug}`} className="group block">
                      <div className="aspect-[3/4] w-28 overflow-hidden bg-[#EAE1D5]">
                        <img
                          src={p.images[0]?.url ?? "/images/wig-deep-curl.jpg"}
                          alt={p.name}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                      </div>
                      <p className="mt-3 font-serif text-xl font-normal text-[#181615] group-hover:text-[#8A6B44]">
                        {p.name}
                      </p>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE1D5] text-xs">
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Starting Price</th>
                {products.map((p) => (
                  <td key={p.id} className="px-5 py-3.5 font-semibold tabular-nums text-[#181615]">
                    {formatBasePrice(p.variants[0]?.priceMinor ?? 0, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Category</th>
                {products.map((p) => <td key={p.id} className="px-5 py-3.5">{p.category.name}</td>)}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Hair Origin</th>
                {products.map((p) => <td key={p.id} className="px-5 py-3.5">{p.hairOrigin}</td>)}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Hair Grade</th>
                {products.map((p) => <td key={p.id} className="px-5 py-3.5">{p.hairGrade}</td>)}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Lace Details</th>
                {products.map((p) => <td key={p.id} className="px-5 py-3.5">{p.laceDetails}</td>)}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Available Lengths</th>
                {products.map((p) => (
                  <td key={p.id} className="px-5 py-3.5 tabular-nums">
                    {Array.from(new Set(p.variants.map((v) => `${v.lengthInches}"`))).join(", ")}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Densities</th>
                {products.map((p) => (
                  <td key={p.id} className="px-5 py-3.5">
                    {Array.from(new Set(p.variants.map((v) => v.density))).join(", ")}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Longevity</th>
                {products.map((p) => <td key={p.id} className="px-5 py-3.5">{p.longevityEstimate}</td>)}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-3.5 font-semibold uppercase tracking-wider text-[#5F564D]">Ready to Ship</th>
                {products.map((p) => (
                  <td key={p.id} className="px-5 py-3.5">
                    {p.variants.some((v) => v.fulfillmentType === "READY_TO_SHIP" && v.stockQty > 0)
                      ? "Yes (24h dispatch)"
                      : "Made to order"}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="bg-[#FAF8F5] px-5 py-4" />
                {products.map((p) => (
                  <td key={p.id} className="px-5 py-4">
                    <Link
                      href={`/products/${p.slug}`}
                      className="inline-block bg-[#181615] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#2E2723]"
                    >
                      Configure Unit
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </StorefrontShell>
  );
}

