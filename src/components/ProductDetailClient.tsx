"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import type { Product, StoreSettings } from "@/lib/types";
import {
  buildQuickProductEnquiryMessage,
  buildWhatsAppUrl,
  formatINR,
} from "@/lib/whatsapp";
import { useCart } from "./CartContext";
import { ProductCard } from "./ProductCard";

export function ProductDetailClient({
  product,
  recommended,
  settings,
}: {
  product: Product;
  recommended: Product[];
  settings: StoreSettings;
}) {
  const { addItem } = useCart();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  const uniqueSizes = useMemo(() => {
    const set = new Set<string>();
    product.variants.forEach((v) => set.add(v.size));
    return Array.from(set);
  }, [product.variants]);

  const [selectedSize, setSelectedSize] = useState<string>(
    uniqueSizes[0] ?? "Standard"
  );

  const flavoursForSize = useMemo(() => {
    const matching = product.variants.filter((v) => v.size === selectedSize);
    return matching.length > 0 ? matching : product.variants;
  }, [product.variants, selectedSize]);

  const [selectedFlavour, setSelectedFlavour] = useState<string>(
    flavoursForSize[0]?.flavour ?? "Original"
  );

  const activeVariant = useMemo(() => {
    return (
      product.variants.find(
        (v) => v.size === selectedSize && v.flavour === selectedFlavour
      ) ??
      flavoursForSize[0] ??
      product.variants[0]
    );
  }, [product.variants, selectedSize, selectedFlavour, flavoursForSize]);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"description" | "nutrition" | "usage">(
    "description"
  );

  const currentPrice = activeVariant?.price ?? product.price;
  const currentCompare = activeVariant?.comparePrice ?? product.comparePrice;
  const variantInStock = product.inStock && (activeVariant?.inStock ?? true);

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    const firstForSize = product.variants.find((v) => v.size === size);
    if (firstForSize) {
      setSelectedFlavour(firstForSize.flavour);
    }
  };

  const handleAddToCart = () => {
    if (!variantInStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brandName: product.brandName ?? "",
      image: product.images[0] || "/images/products/whey-gold.jpg",
      variantId: activeVariant?.id ?? "default",
      size: activeVariant?.size ?? selectedSize,
      flavour: activeVariant?.flavour ?? selectedFlavour,
      price: currentPrice,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildQuickProductEnquiryMessage({
      brandName: product.brandName ?? "",
      productName: product.name,
      size: activeVariant?.size ?? selectedSize,
      flavour: activeVariant?.flavour ?? selectedFlavour,
      price: currentPrice,
      quantity,
    })
  );

  const images =
    product.images.length > 0
      ? product.images
      : ["/images/products/whey-gold.jpg"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 mb-6">
        <Link href="/" className="hover:text-[#111111]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/shop?category=${product.categorySlug}`}
          className="hover:text-[#111111]"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#111111] font-medium">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-3">
          {images.length > 1 && (
            <div className="flex sm:flex-col gap-2.5">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#F4F4F5] border p-2 overflow-hidden transition-colors ${
                    selectedImageIdx === idx
                      ? "border-[#111111]"
                      : "border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 bg-[#F4F4F5] border border-zinc-200 rounded-2xl aspect-square p-6 sm:p-10 flex items-center justify-center">
            <img
              src={images[selectedImageIdx] ?? images[0]}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Info & Actions */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <Link
              href={`/shop?brand=${product.brandSlug}`}
              className="text-sm font-semibold text-zinc-500 hover:text-[#111111]"
            >
              {product.brandName}
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-1 tracking-tight">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="text-sm text-zinc-600 mt-1.5">{product.subtitle}</p>
            )}
          </div>

          {/* Price & Stock */}
          <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-zinc-200">
            <span className="text-3xl font-extrabold text-[#111111]">
              {formatINR(currentPrice)}
            </span>
            {currentCompare && currentCompare > currentPrice && (
              <span className="text-base text-zinc-400 line-through">
                {formatINR(currentCompare)}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
                variantInStock
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  variantInStock ? "bg-emerald-600" : "bg-red-600"
                }`}
              />
              {variantInStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          {/* Size Selector */}
          {uniqueSizes.length > 0 && (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-600 mb-2">
                Size:
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => handleSizeChange(size)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                      selectedSize === size
                        ? "bg-[#FACC15] border-[#FACC15] text-[#111111]"
                        : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Flavour Selector */}
          {flavoursForSize.length > 0 && (
            <div>
              <label
                htmlFor="flavour-select"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-2"
              >
                Flavour:
              </label>
              <select
                id="flavour-select"
                value={selectedFlavour}
                onChange={(e) => setSelectedFlavour(e.target.value)}
                className="w-full sm:w-80 border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#111111] bg-white focus:outline-none focus:border-[#111111]"
              >
                {flavoursForSize.map((v) => (
                  <option key={v.id} value={v.flavour}>
                    {v.flavour} {!v.inStock ? "(Out of Stock)" : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="inline-flex items-center border border-zinc-300 rounded-lg bg-white w-fit">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-zinc-600 hover:text-[#111111]"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-bold text-sm">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-3 text-zinc-600 hover:text-[#111111]"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!variantInStock}
              className={`flex-1 py-3 px-6 rounded-lg font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                !variantInStock
                  ? "bg-zinc-200 text-zinc-500 cursor-not-allowed"
                  : added
                  ? "bg-[#111111] text-[#FACC15]"
                  : "bg-[#FACC15] hover:bg-[#EAB308] text-[#111111]"
              }`}
            >
              {!variantInStock ? (
                "Currently Out of Stock"
              ) : added ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Enquiry Cart
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </>
              )}
            </button>
          </div>

          {/* Direct WhatsApp Enquiry */}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-6 rounded-lg border border-zinc-300 hover:border-[#111111] text-[#111111] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            Enquire on WhatsApp
          </a>

          <div className="flex items-center gap-2 text-xs text-zinc-500 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              100% genuine sealed pack · Same-day Bhopal delivery &amp; pan-India shipping
            </span>
          </div>

          {/* Highlights Strip */}
          {product.highlights.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-zinc-200">
              {product.highlights.map((h, i) => (
                <div
                  key={i}
                  className="bg-[#F8F8FA] border border-zinc-200 rounded-xl p-3 text-center"
                >
                  <div className="text-base font-extrabold text-[#111111]">
                    {h.value}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">{h.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs: Description / Nutritional Info / How to Use */}
      <div className="mt-12 border-t border-zinc-200 pt-8">
        <div className="flex gap-6 border-b border-zinc-200 mb-6">
          {[
            { id: "description", label: "Description" },
            { id: "nutrition", label: "Nutritional Info" },
            { id: "usage", label: "How to Use" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(tab.id as "description" | "nutrition" | "usage")
              }
              className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-[#111111] text-[#111111]"
                  : "border-transparent text-zinc-500 hover:text-[#111111]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "description" && (
          <div className="max-w-3xl text-sm text-zinc-700 leading-relaxed space-y-3">
            <p>{product.description}</p>
          </div>
        )}

        {activeTab === "nutrition" && (
          <div className="max-w-xl">
            {product.nutritionalInfo.length === 0 ? (
              <p className="text-sm text-zinc-500">
                Nutritional information verified on product label.
              </p>
            ) : (
              <div className="border border-zinc-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-[#F8F8FA] text-left">
                    <tr>
                      <th className="px-4 py-2.5 font-bold text-[#111111]">
                        Nutrient
                      </th>
                      <th className="px-4 py-2.5 font-bold text-[#111111] text-right">
                        Per Serving
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {product.nutritionalInfo.map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2.5 text-zinc-700">
                          {row.nutrient}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-[#111111] text-right">
                          {row.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "usage" && (
          <div className="max-w-3xl text-sm text-zinc-700 leading-relaxed">
            <p>{product.howToUse || "Follow label directions or consult our store team."}</p>
          </div>
        )}
      </div>

      {/* Recommended Products */}
      {recommended.length > 0 && (
        <div className="mt-14 pt-10 border-t border-zinc-200">
          <h2 className="text-2xl font-extrabold text-[#111111] mb-6">
            Recommended With This
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommended.slice(0, 4).map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
