"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Heart, ShoppingCart, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/whatsapp";
import { useCart } from "./CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const defaultVariant =
    product.variants.find((v) => v.inStock) ?? product.variants[0];
  const displayPrice = defaultVariant?.price ?? product.price;
  const displayCompare = defaultVariant?.comparePrice ?? product.comparePrice;
  const subtitleText = defaultVariant
    ? `${defaultVariant.size} · ${
        product.variants.length > 1 ? "Multiple Flavours" : defaultVariant.flavour
      }`
    : product.subtitle;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.inStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brandName: product.brandName ?? "",
      image: product.images[0] || "/images/products/whey-gold.jpg",
      variantId: defaultVariant?.id ?? "default",
      size: defaultVariant?.size ?? "Standard",
      flavour: defaultVariant?.flavour ?? "Original",
      price: displayPrice,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="group bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col hover:border-zinc-300 hover:shadow-md transition-all">
      {/* Image Box */}
      <div className="relative bg-[#F4F4F5] aspect-square p-5 flex items-center justify-center overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          className="w-full h-full flex items-center justify-center"
        >
          <img
            src={product.images[0] || "/images/products/whey-gold.jpg"}
            alt={`${product.brandName ?? ""} ${product.name}`}
            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.bestseller && product.inStock && (
            <span className="bg-[#FACC15] text-[#111111] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
              Bestseller
            </span>
          )}
          {!product.inStock && (
            <span className="bg-zinc-900 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
              Out of Stock
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setWishlisted(!wishlisted)}
          aria-label="Save product"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-red-500 transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? "fill-red-500 text-red-500" : ""}`}
          />
        </button>
      </div>

      {/* Details */}
      <div className="p-4 flex flex-col flex-1">
        <div className="text-xs font-medium text-zinc-500 mb-0.5">
          {product.brandName}
        </div>
        <Link
          href={`/products/${product.slug}`}
          className="font-bold text-[#111111] text-base leading-snug hover:text-zinc-700 line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="text-xs text-zinc-500 mt-1 line-clamp-1">{subtitleText}</p>

        <div className="flex items-center gap-1 mt-1.5 text-xs text-zinc-500">
          <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
          <span className="font-semibold text-[#111111]">4.9</span>
        </div>

        <div className="mt-2.5 mb-3 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-[#111111]">
            {formatINR(displayPrice)}
          </span>
          {displayCompare && displayCompare > displayPrice && (
            <span className="text-xs text-zinc-400 line-through">
              {formatINR(displayCompare)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!product.inStock}
          className={`mt-auto w-full py-2.5 px-4 rounded-lg font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
            !product.inStock
              ? "bg-zinc-100 text-zinc-400 cursor-not-allowed"
              : added
              ? "bg-[#111111] text-[#FACC15]"
              : "bg-[#FACC15] hover:bg-[#EAB308] text-[#111111]"
          }`}
        >
          {!product.inStock ? (
            "Currently Unavailable"
          ) : added ? (
            <>
              <Check className="w-4 h-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}
