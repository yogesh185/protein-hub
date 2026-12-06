"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { useStore } from "@/components/StoreContext";

export default function ProductPage() {
  const params = useParams<{ slug: string }>();
  const { products, settings } = useStore();
  const product = products.find((p) => p.slug === params.slug);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#111111]">
          Product not found
        </h1>
        <Link
          href="/shop"
          className="inline-block bg-[#FACC15] text-[#111111] font-bold text-sm px-6 py-3 rounded-lg"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const recommended =
    product.recommendedIds.length > 0
      ? products.filter(
          (p) => p.published && product.recommendedIds.includes(p.id)
        )
      : products
          .filter((p) => p.published && p.id !== product.id)
          .slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      recommended={recommended}
      settings={settings}
    />
  );
}
