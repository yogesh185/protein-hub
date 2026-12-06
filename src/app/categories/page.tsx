import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { getCategories } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function CategoriesPage() {
  const categories = getCategories();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="max-w-2xl mb-8">
        <h1 className="text-3xl font-extrabold text-[#111111] tracking-tight">
          Supplement Categories
        </h1>
        <p className="text-sm text-zinc-500 mt-1.5">
          Explore our curated range of sports nutrition by supplement type.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group bg-white border border-zinc-200 hover:border-[#111111] rounded-2xl p-6 flex flex-col justify-between transition-all hover:shadow-md"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#F8F8FA] border border-zinc-200 group-hover:bg-[#FACC15] group-hover:border-[#FACC15] flex items-center justify-center text-[#111111] mb-4 transition-colors">
                <CategoryIcon icon={cat.icon} className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-extrabold text-[#111111]">
                {cat.name}
              </h2>
              <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                {cat.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs font-bold text-[#111111]">
              <span>{cat.productCount ?? 0} Products</span>
              <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                Browse <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
