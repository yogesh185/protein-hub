import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { getBrands } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function BrandsPage() {
  const brands = getBrands();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="max-w-2xl mb-8">
        <h1 className="text-3xl font-extrabold text-[#111111] tracking-tight">
          Trusted Brands
        </h1>
        <p className="text-sm text-zinc-500 mt-1.5">
          Every brand stocked at Protein Hub Bhopal is sourced through official
          importers with verifiable batch seals.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={`/brands/${brand.slug}`}
            className="group bg-white border border-zinc-200 hover:border-[#111111] rounded-2xl p-6 flex flex-col justify-between transition-all hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider bg-[#F8F8FA] border border-zinc-200 px-2.5 py-1 rounded-full text-zinc-600">
                  {brand.country || "Global"}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  100% Genuine
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-[#111111]">
                {brand.name}
              </h2>
              <p className="text-sm text-zinc-500 mt-1.5 leading-relaxed">
                {brand.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs font-bold text-[#111111]">
              <span>{brand.productCount ?? 0} Products Available</span>
              <span className="inline-flex items-center gap-1">
                View Products <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
