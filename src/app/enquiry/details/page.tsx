"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCart } from "@/components/CartContext";
import { EnquiryStepper } from "@/components/EnquiryStepper";
import type { EnquiryCustomerDetails } from "@/lib/types";

export default function EnquiryDetailsPage() {
  const router = useRouter();
  const { items, details, setDetails, hydrated } = useCart();
  const [form, setForm] = useState<EnquiryCustomerDetails>(details);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Please enter your name, phone number, and delivery address.");
      return;
    }
    setDetails(form);
    router.push("/enquiry/summary");
  };

  if (hydrated && items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#111111]">
          Your cart is empty
        </h1>
        <p className="text-sm text-zinc-500">
          Add at least one product before entering enquiry details.
        </p>
        <Link
          href="/shop"
          className="inline-block bg-[#FACC15] text-[#111111] font-bold text-sm px-6 py-3 rounded-lg"
        >
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] text-center mb-6">
        Enquiry Details
      </h1>

      <EnquiryStepper activeStep={2} />

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Arjun Sharma"
              className="w-full border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
              Phone / WhatsApp Number *
            </label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="e.g. 98260 12345"
              className="w-full border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-2">
            Delivery Preference *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                id: "bhopal-local",
                title: "Bhopal Same-Day",
                sub: "Local home delivery",
              },
              {
                id: "bhopal-pickup",
                title: "Store Pickup",
                sub: "MP Nagar Zone II",
              },
              {
                id: "pan-india",
                title: "Pan-India Courier",
                sub: "2–5 business days",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    deliveryType: opt.id as EnquiryCustomerDetails["deliveryType"],
                    city: opt.id === "pan-india" && form.city === "Bhopal" ? "" : opt.id !== "pan-india" ? "Bhopal" : form.city,
                  })
                }
                className={`p-3 rounded-xl border text-left transition-colors ${
                  form.deliveryType === opt.id
                    ? "bg-[#FACC15]/15 border-[#FACC15] text-[#111111]"
                    : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400"
                }`}
              >
                <div className="font-bold text-sm">{opt.title}</div>
                <div className="text-xs text-zinc-500">{opt.sub}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
              City *
            </label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Bhopal"
              className="w-full border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
              Area / PIN Code
            </label>
            <input
              type="text"
              value={form.areaOrPin}
              onChange={(e) => setForm({ ...form, areaOrPin: e.target.value })}
              placeholder="e.g. Arera Colony / 462016"
              className="w-full border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
            Delivery Address *
          </label>
          <textarea
            rows={2}
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="House/Flat no., Street, Landmark"
            className="w-full border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1.5">
            Optional Notes
          </label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Preferred delivery time or flavour backup..."
            className="w-full border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
          <Link
            href="/cart"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm font-semibold text-zinc-600 hover:text-[#111111] py-3 px-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </Link>
          <button
            type="submit"
            className="w-full sm:w-auto bg-[#FACC15] hover:bg-[#EAB308] text-[#111111] font-bold text-sm py-3.5 px-7 rounded-lg inline-flex items-center justify-center gap-2"
          >
            Review Enquiry
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
