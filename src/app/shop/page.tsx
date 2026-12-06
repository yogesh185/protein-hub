"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ShopCatalogueClient } from "@/components/ShopCatalogueClient";
import { useStore } from "@/components/StoreContext";

function ShopContent() {
  const searchParams = useSearchParams();
  const { products, categories, brands } = useStore();
  const publishedProducts = products.filter((p) => p.published);

  return (
    <ShopCatalogueClient
      key={`${searchParams.get("category") ?? ""}-${searchParams.get("brand") ?? ""}-${searchParams.get("q") ?? ""}`}
      products={publishedProducts}
      categories={categories}
      brands={brands}
      initialCategory={searchParams.get("category") ?? ""}
      initialBrand={searchParams.get("brand") ?? ""}
      initialSearch={searchParams.get("q") ?? ""}
    />
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-sm text-zinc-500">
          Loading products...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
