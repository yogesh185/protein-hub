import { ShopCatalogueClient } from "@/components/ShopCatalogueClient";
import { getBrands, getCategories, getProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; brand?: string; q?: string }>;
}) {
  const params = await searchParams;
  const products = getProducts();
  const categories = getCategories();
  const brands = getBrands();

  return (
    <ShopCatalogueClient
      products={products}
      categories={categories}
      brands={brands}
      initialCategory={params.category ?? ""}
      initialBrand={params.brand ?? ""}
      initialSearch={params.q ?? ""}
    />
  );
}
