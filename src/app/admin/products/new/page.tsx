import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { NewProductForm } from "@/components/admin/new-product-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <AdminShell
      title="Create New Wig Listing"
      subtitle="Add editorial specifications and one or more sellable SKU variants"
      actions={<Link href="/admin/products" className="text-xs underline">← Back to Products</Link>}
    >
      <NewProductForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
    </AdminShell>
  );
}

