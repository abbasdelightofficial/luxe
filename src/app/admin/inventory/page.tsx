import { AdminShell } from "@/components/admin/admin-shell";
import { InlineStockEditor } from "@/components/admin/inline-stock-editor";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const variants = await prisma.productVariant.findMany({
    where: { isActive: true },
    orderBy: [{ stockQty: "asc" }, { sku: "asc" }],
    include: { product: { select: { name: true } } },
  });

  return (
    <AdminShell
      title="Inventory & SKU Matrix"
      subtitle="Inline stock counts and base USD pricing sorted with lowest stock first"
    >
      <div className="table-wrapper border border-[#E2D9CD] bg-white">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70 uppercase tracking-wider text-[#7D6951]">
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Spec</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Edit Stock / USD Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE1D5]">
            {variants.map((v) => (
              <tr key={v.id} className={v.stockQty <= v.lowStockThreshold ? "bg-[#FBF6EE]" : ""}>
                <td className="px-4 py-3 font-medium tabular-nums">{v.sku}</td>
                <td className="px-4 py-3 font-serif text-base text-[#181615]">{v.product.name}</td>
                <td className="px-4 py-3 text-[#5F564D]">
                  {v.lengthInches}&quot; · {v.colour} · {v.density} · {v.capSize}
                </td>
                <td className="px-4 py-3">
                  {v.stockQty === 0 ? (
                    <span className="rounded-full bg-[#F6E8E7] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#7D2B27]">Out of Stock</span>
                  ) : v.stockQty <= v.lowStockThreshold ? (
                    <span className="rounded-full bg-[#F4EEE1] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#7A511D]">Low Stock</span>
                  ) : (
                    <span className="rounded-full bg-[#E4EFE8] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#1F4A35]">Healthy</span>
                  )}
                </td>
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

