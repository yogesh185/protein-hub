"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Info,
  MessageCircle,
} from "lucide-react";
import { useCart } from "@/components/CartContext";
import { EnquiryStepper } from "@/components/EnquiryStepper";
import {
  buildCartEnquiryMessage,
  buildWhatsAppUrl,
  formatINR,
} from "@/lib/whatsapp";

export default function EnquirySummaryPage() {
  const { items, details, subtotal, hydrated } = useCart();
  const [whatsappNumber, setWhatsappNumber] = useState("919039586069");
  const [copied, setCopied] = useState(false);

  const handleLogAndOpenWhatsApp = () => {
    const itemsSummary = items
      .map(
        (i) =>
          `${i.brandName} ${i.name} (${i.size} · ${i.flavour}) x ${i.quantity}`
      )
      .join("; ");
    fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: details.fullName || "Customer",
        phone: details.phone,
        city: details.city,
        deliveryType: details.deliveryType,
        address: details.address,
        itemsSummary,
        subtotal,
      }),
    }).catch(() => {});
  };

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data: { settings?: { whatsappNumber?: string } }) => {
        if (data.settings?.whatsappNumber) {
          setWhatsappNumber(data.settings.whatsappNumber);
        }
      })
      .catch(() => {});
  }, []);

  if (hydrated && items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#111111]">
          No items in enquiry
        </h1>
        <Link
          href="/shop"
          className="inline-block bg-[#FACC15] text-[#111111] font-bold text-sm px-6 py-3 rounded-lg"
        >
          Browse Shop
        </Link>
      </div>
    );
  }

  const message = buildCartEnquiryMessage(items, details);
  const waHref = buildWhatsAppUrl(whatsappNumber, message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] text-center mb-6">
        Enquiry Summary
      </h1>

      <EnquiryStepper activeStep={3} />

      <div className="space-y-6">
        {/* Notice Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-sm text-amber-900">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Enquiry Only:</strong> Sending this WhatsApp message does
            not place an automated order. Our Bhopal store team will confirm
            stock availability, delivery charges, and payment options directly
            with you.
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 mb-3">
              Selected Products
            </h2>
            <div className="divide-y divide-zinc-200">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <div className="font-bold text-[#111111]">
                      {item.brandName} {item.name}
                    </div>
                    <div className="text-xs text-zinc-500">
                      {item.size} · {item.flavour} × {item.quantity}
                    </div>
                  </div>
                  <div className="font-bold text-[#111111] shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-zinc-200 pt-3 mt-2 flex items-center justify-between">
              <span className="font-bold text-sm text-zinc-600">
                Estimated Subtotal
              </span>
              <span className="font-extrabold text-xl text-[#111111]">
                {formatINR(subtotal)}
              </span>
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
                Customer &amp; Delivery Details
              </h2>
              <Link
                href="/enquiry/details"
                className="text-xs font-semibold text-[#111111] underline"
              >
                Edit
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-zinc-700">
              <div>
                <span className="text-zinc-500">Name:</span>{" "}
                <strong className="text-[#111111]">{details.fullName || "—"}</strong>
              </div>
              <div>
                <span className="text-zinc-500">Phone:</span>{" "}
                <strong className="text-[#111111]">{details.phone || "—"}</strong>
              </div>
              <div>
                <span className="text-zinc-500">City / Area:</span>{" "}
                <strong className="text-[#111111]">
                  {details.city} {details.areaOrPin ? `(${details.areaOrPin})` : ""}
                </strong>
              </div>
              <div>
                <span className="text-zinc-500">Option:</span>{" "}
                <strong className="text-[#111111]">
                  {details.deliveryType === "bhopal-local"
                    ? "Bhopal Same-Day Delivery"
                    : details.deliveryType === "bhopal-pickup"
                    ? "Store Pickup (MP Nagar)"
                    : "Pan-India Courier"}
                </strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-zinc-500">Address:</span>{" "}
                <strong className="text-[#111111]">{details.address || "—"}</strong>
              </div>
              {details.notes && (
                <div className="sm:col-span-2">
                  <span className="text-zinc-500">Notes:</span>{" "}
                  <strong className="text-[#111111]">{details.notes}</strong>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleLogAndOpenWhatsApp}
            className="flex-1 bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-base py-4 px-6 rounded-xl inline-flex items-center justify-center gap-2.5 transition-colors shadow-sm"
          >
            <MessageCircle className="w-5 h-5" />
            Send Enquiry on WhatsApp
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="sm:w-48 border border-zinc-300 hover:border-[#111111] bg-white text-[#111111] font-semibold text-sm py-4 px-4 rounded-xl inline-flex items-center justify-center gap-2"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied!" : "Copy Message"}
          </button>
        </div>

        <div className="text-center">
          <Link
            href="/enquiry/details"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-[#111111]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Details
          </Link>
        </div>
      </div>
    </div>
  );
}
