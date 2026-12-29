import { CatalogueView } from "@/components/catalogue-view";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  return <CatalogueView searchParams={sp} />;
}

