import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { InlineStockEditor } from "@/components/admin/inline-stock-editor";
import { StatusBadge } from "@/components/ui/badges";
import { prisma } from "@/lib/prisma";
import { updateProductStatusAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { lengthInches: "asc" } },
    },
  });
  if (!product) notFound();

  return (
    <AdminShell
      title={product.name}
      subtitle={`${product.category.name} · ${product.slug}`}
      actions={
        <div className="flex items-center gap-2">
          <Link href={`/products/${product.slug}`} className="border border-[#D8CEC0] bg-white px-3 py-1.5 text-xs">
            View Live PDP
          </Link>
          <Link href="/admin/products" className="text-xs underline">← Products</Link>
        </div>
      }
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-[#E2D9CD] bg-white p-5">
        <div className="flex items-center gap-3">
          <StatusBadge status={product.status} />
          <span className="text-xs text-[#5F564D]">{product.laceDetails} · {product.hairOrigin}</span>
        </div>
        <div className="flex gap-2">
          {(["ACTIVE", "DRAFT", "ARCHIVED"] as const).map((st) => (
            <form
              key={st}
              action={async () => {
                "use server";
                await updateProductStatusAction(product.id, st);
              }}
            >
              <button
                type="submit"
                className={`border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                  product.status === st
                    ? "border-[#181615] bg-[#181615] text-white"
                    : "border-[#D8CEC0] bg-white hover:border-[#181615]"
                }`}
              >
                {st}
              </button>
            </form>
          ))}
        </div>
      </div>

      <div className="table-wrapper border border-[#E2D9CD] bg-white">
        <table className="w-full min-w-[740px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70 uppercase tracking-wider text-[#7D6951]">
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Configuration</th>
              <th className="px-4 py-3">Fulfilment</th>
              <th className="px-4 py-3">Stock &amp; Price (USD)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE1D5]">
            {product.variants.map((v) => (
              <tr key={v.id}>
                <td className="px-4 py-3 font-medium tabular-nums">{v.sku}</td>
                <td className="px-4 py-3">
                  {v.lengthInches}&quot; · {v.texture} · {v.colour} · {v.density} · {v.capSize}
                </td>
                <td className="px-4 py-3">{v.fulfillmentType.replace(/_/g, " ")}</td>
                <td className="px-4 py-3">
                  <InlineStockEditor variantId={v.id} initialStock={v.stockQty} initialPriceMinor={v.priceMinor} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

