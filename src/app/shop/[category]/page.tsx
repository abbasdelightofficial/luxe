import { CatalogueView } from "@/components/catalogue-view";

export const dynamic = "force-dynamic";

export default async function CategoryShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ category }, sp] = await Promise.all([params, searchParams]);
  return <CatalogueView categorySlug={category} searchParams={sp} />;
}

