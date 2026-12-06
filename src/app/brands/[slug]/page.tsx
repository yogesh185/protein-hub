import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { getBrands, getProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function BrandProductsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brands = getBrands();
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) {
    notFound();
  }

  const products = getProducts({ brandSlug: slug });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <nav className="flex items-center gap-1.5 text-xs text-zinc-500 mb-5">
        <Link href="/" className="hover:text-[#111111]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/brands" className="hover:text-[#111111]">
          Brands
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#111111] font-medium">{brand.name}</span>
      </nav>

      {/* Dark Brand Hero Banner */}
      <div className="bg-[#111111] text-white rounded-2xl p-6 sm:p-10 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FACC15]">
            <ShieldCheck className="w-4 h-4" />
            100% Authorized {brand.country} Brand
          </div>
          <h1 className="font-[family-name:var(--font-oswald)] text-3xl sm:text-4xl font-bold uppercase tracking-tight">
            {brand.name}
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
            {brand.description}
          </p>
        </div>

        <div className="bg-white/10 border border-white/15 rounded-xl px-6 py-4 text-center shrink-0">
          <div className="text-2xl font-extrabold text-[#FACC15]">
            {products.length}
          </div>
          <div className="text-xs text-zinc-300 mt-0.5">Available Products</div>
        </div>
      </div>

      <h2 className="text-xl font-extrabold text-[#111111] mb-5">
        {brand.name} Products ({products.length})
      </h2>

      {products.length === 0 ? (
        <div className="bg-[#F8F8FA] border border-zinc-200 rounded-2xl p-10 text-center">
          <p className="text-sm text-zinc-500">
            No products currently listed under {brand.name}.
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-block bg-[#FACC15] text-[#111111] font-bold text-sm px-5 py-2.5 rounded-lg"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
