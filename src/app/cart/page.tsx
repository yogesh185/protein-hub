"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/CartContext";
import { EnquiryStepper } from "@/components/EnquiryStepper";
import { formatINR } from "@/lib/whatsapp";

export default function CartPage() {
  const { items, subtotal, totalItems, hydrated, updateQuantity, removeItem } =
    useCart();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] text-center mb-6">
        Your Enquiry
      </h1>

      <EnquiryStepper activeStep={1} />

      {!hydrated ? (
        <div className="bg-[#F8F8FA] rounded-2xl p-10 text-center text-sm text-zinc-500">
          Loading your cart...
        </div>
      ) : items.length === 0 ? (
        <div className="bg-[#F8F8FA] border border-zinc-200 rounded-2xl p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-white border border-zinc-200 flex items-center justify-center mx-auto text-zinc-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-[#111111]">
            Your enquiry cart is empty
          </h2>
          <p className="text-sm text-zinc-500 max-w-md mx-auto">
            Browse our supplement catalogue to add whey protein, creatine,
            pre-workouts, or vitamins to your enquiry.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm px-6 py-3 rounded-lg"
          >
            Browse Supplements
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-bold text-[#111111] mb-2">
              Your Cart ({totalItems})
            </h2>

            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="bg-white border border-zinc-200 rounded-xl p-4 flex gap-4 items-center"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="w-20 h-20 rounded-lg bg-[#F4F4F5] p-2 shrink-0 flex items-center justify-center"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="text-xs text-zinc-500">{item.brandName}</div>
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-bold text-sm text-[#111111] hover:underline block truncate"
                  >
                    {item.name}
                  </Link>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    {item.size} · {item.flavour}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-zinc-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity - 1
                          )
                        }
                        className="p-1.5 text-zinc-600 hover:text-[#111111]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity + 1
                          )
                        }
                        className="p-1.5 text-zinc-600 hover:text-[#111111]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="font-extrabold text-sm text-[#111111]">
                      {formatINR(item.price * item.quantity)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.variantId)}
                  className="p-2 text-zinc-400 hover:text-red-600 self-start"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Summary Box */}
          <div className="lg:col-span-5 bg-[#F8F8FA] border border-zinc-200 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-base text-[#111111]">
              Estimated Summary
            </h3>
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-600">Subtotal ({totalItems} items)</span>
              <span className="font-extrabold text-lg text-[#111111]">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="text-xs text-zinc-500 border-t border-zinc-200 pt-3">
              Delivery charges &amp; final stock availability will be confirmed by
              the Protein Hub team on WhatsApp.
            </p>

            <Link
              href="/enquiry/details"
              className="w-full bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm py-3.5 px-5 rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              Continue to Details
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/shop"
              className="block text-center text-xs font-semibold text-zinc-600 hover:text-[#111111]"
            >
              + Add more supplements
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
