import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/ui/badges";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { where: { isActive: true } },
    },
  });

  return (
    <AdminShell
      title="Products & Catalogue"
      subtitle="Manage wig listings, specs, variant matrices, and storefront visibility"
      actions={
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 bg-[#181615] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FAF8F5]"
        >
          <Plus className="h-3.5 w-3.5" />
          New Product
        </Link>
      }
    >
      <div className="table-wrapper border border-[#E2D9CD] bg-white">
        <table className="w-full min-w-[740px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70 uppercase tracking-wider text-[#7D6951]">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Variants</th>
              <th className="px-4 py-3">Total Stock</th>
              <th className="px-4 py-3">Price Range (USD)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE1D5]">
            {products.map((p) => {
              const totalStock = p.variants.reduce((s, v) => s + v.stockQty, 0);
              const min = p.variants.length ? Math.min(...p.variants.map((v) => v.priceMinor)) : 0;
              const max = p.variants.length ? Math.max(...p.variants.map((v) => v.priceMinor)) : 0;
              return (
                <tr key={p.id} className="hover:bg-[#FAF8F5]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]?.url ?? "/images/wig-deep-curl.jpg"} alt={p.name} className="h-12 w-9 object-cover bg-[#EDE6DC]" />
                      <div>
                        <p className="font-serif text-base text-[#181615]">{p.name}</p>
                        <p className="text-[11px] text-[#5F564D]">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.category.name}</td>
                  <td className="px-4 py-3 tabular-nums">{p.variants.length} SKUs</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{totalStock}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatMinor(min, { code: "USD", minorUnitDigits: 2 })} –{" "}
                    {formatMinor(max, { code: "USD", minorUnitDigits: 2 })}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/products/${p.id}`} className="font-semibold text-[#8A6B44] hover:underline">
                      Manage
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

