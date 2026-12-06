import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import {
  getProductBySlug,
  getRecommendedProducts,
  getStoreSettings,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const recommended = getRecommendedProducts(product);
  const settings = getStoreSettings();

  return (
    <ProductDetailClient
      product={product}
      recommended={recommended}
      settings={settings}
    />
  );
}
