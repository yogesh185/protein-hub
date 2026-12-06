"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import type { Brand, Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface ShopCatalogueClientProps {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  initialCategory?: string;
  initialBrand?: string;
  initialSearch?: string;
}

export function ShopCatalogueClient({
  products,
  categories,
  brands,
  initialCategory = "",
  initialBrand = "",
  initialSearch = "",
}: ShopCatalogueClientProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialBrand ? [initialBrand] : []
  );
  const [search, setSearch] = useState(initialSearch);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<
    "newest" | "featured" | "price-asc" | "price-desc"
  >("newest");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleCategory = (slug: string) => {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const toggleBrand = (slug: string) => {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const clearAll = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSearch("");
    setInStockOnly(false);
    setMaxPrice(null);
    setSortBy("newest");
  };

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    search.trim() !== "" ||
    inStockOnly ||
    maxPrice !== null;

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(p.categorySlug ?? "")
      ) {
        return false;
      }
      if (
        selectedBrands.length > 0 &&
        !selectedBrands.includes(p.brandSlug ?? "")
      ) {
        return false;
      }
      if (inStockOnly && !p.inStock) return false;
      if (maxPrice !== null && p.price > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.brandName ?? ""} ${p.categoryName ?? ""} ${p.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "featured") {
        const scoreA = (a.featured ? 2 : 0) + (a.bestseller ? 1 : 0);
        const scoreB = (b.featured ? 2 : 0) + (b.bestseller ? 1 : 0);
        return scoreB - scoreA;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    products,
    selectedCategories,
    selectedBrands,
    inStockOnly,
    maxPrice,
    search,
    sortBy,
  ]);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#111111]">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold text-zinc-500 hover:text-[#111111] underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="border-t border-zinc-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3">
          Categories
        </h3>
        <div className="space-y-2.5">
          {categories.map((cat) => {
            const checked = selectedCategories.includes(cat.slug);
            return (
              <label
                key={cat.id}
                className="flex items-center justify-between text-sm cursor-pointer group"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.slug)}
                    className="w-4 h-4 rounded border-zinc-300 accent-[#FACC15]"
                  />
                  <span className="text-zinc-700 group-hover:text-[#111111]">
                    {cat.name}
                  </span>
                </span>
                <span className="text-xs text-zinc-400">
                  ({cat.productCount ?? 0})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-zinc-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3">
          Brands
        </h3>
        <div className="space-y-2.5">
          {brands.map((brand) => {
            const checked = selectedBrands.includes(brand.slug);
            return (
              <label
                key={brand.id}
                className="flex items-center justify-between text-sm cursor-pointer group"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBrand(brand.slug)}
                    className="w-4 h-4 rounded border-zinc-300 accent-[#FACC15]"
                  />
                  <span className="text-zinc-700 group-hover:text-[#111111]">
                    {brand.name}
                  </span>
                </span>
                <span className="text-xs text-zinc-400">
                  ({brand.productCount ?? 0})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price */}
      <div className="border-t border-zinc-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3">
          Price Range
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "All", val: null },
            { label: "Under ₹1,500", val: 1500 },
            { label: "Under ₹3,500", val: 3500 },
            { label: "Under ₹6,000", val: 6000 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setMaxPrice(opt.val)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                maxPrice === opt.val
                  ? "bg-[#FACC15] border-[#FACC15] text-[#111111]"
                  : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-zinc-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3">
          Availability
        </h3>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-zinc-700">In Stock Only</span>
          <button
            type="button"
            role="switch"
            aria-checked={inStockOnly}
            onClick={() => setInStockOnly(!inStockOnly)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              inStockOnly ? "bg-[#FACC15]" : "bg-zinc-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                inStockOnly ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-500 mb-4">
        <Link href="/" className="hover:text-[#111111]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#111111] font-medium">Shop</span>
      </nav>

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <h1 className="text-3xl font-extrabold text-[#111111] tracking-tight">
            Shop All
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Explore our complete range of supplements
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search input */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or brand..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-[#111111]"
            />
          </div>

          <span className="text-xs font-semibold text-zinc-500">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "Product" : "Products"}
          </span>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | "newest"
                  | "featured"
                  | "price-asc"
                  | "price-desc"
              )
            }
            className="text-sm border border-zinc-200 rounded-lg px-3 py-2 bg-white text-[#111111] focus:outline-none focus:border-[#111111]"
          >
            <option value="newest">Sort by: Newest</option>
            <option value="featured">Sort by: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 text-sm font-semibold border border-zinc-200 rounded-lg px-3 py-2"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">{FilterPanel}</aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-[#F8F8FA] border border-zinc-200 rounded-2xl p-10 text-center">
              <h3 className="text-lg font-bold text-[#111111]">
                No matching products found
              </h3>
              <p className="text-sm text-zinc-500 mt-1">
                Try clearing some filters or searching with a different keyword.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-semibold text-sm px-5 py-2.5 rounded-lg"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-80 max-w-full bg-white h-full p-6 overflow-y-auto shadow-xl">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-zinc-500 hover:text-[#111111]"
            >
              <X className="w-5 h-5" />
            </button>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full bg-[#111111] text-white font-semibold text-sm py-3 rounded-lg"
            >
              Show {filteredProducts.length} Products
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
