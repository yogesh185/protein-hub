import type { CartItem, EnquiryCustomerDetails } from "./types";

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = phoneNumber.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildCartEnquiryMessage(
  items: CartItem[],
  details: EnquiryCustomerDetails
): string {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryLabel =
    details.deliveryType === "bhopal-local"
      ? "Same-Day Bhopal Local Delivery"
      : details.deliveryType === "bhopal-pickup"
      ? "Store Pickup (MP Nagar, Bhopal)"
      : "Pan-India Courier Delivery";

  const lines: string[] = [
    "*NEW PRODUCT ENQUIRY — PROTEIN HUB*",
    "",
    "*Selected Products:*",
  ];

  items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.brandName} ${item.name} (${item.size} · ${item.flavour}) × ${item.quantity} — ${formatINR(item.price * item.quantity)}`
    );
  });

  lines.push("");
  lines.push(`*Estimated Subtotal:* ${formatINR(subtotal)}`);
  lines.push("_(Delivery charges & final availability to be confirmed by store)_");
  lines.push("");
  lines.push("*Customer & Delivery Details:*");
  lines.push(`• Name: ${details.fullName}`);
  lines.push(`• Phone / WhatsApp: ${details.phone}`);
  lines.push(`• Delivery Option: ${deliveryLabel}`);
  lines.push(`• City: ${details.city}`);
  if (details.areaOrPin) {
    lines.push(`• Area / PIN: ${details.areaOrPin}`);
  }
  lines.push(`• Address: ${details.address}`);
  if (details.notes.trim()) {
    lines.push(`• Notes: ${details.notes.trim()}`);
  }

  return lines.join("\n");
}

export function buildQuickProductEnquiryMessage(params: {
  brandName: string;
  productName: string;
  size: string;
  flavour: string;
  price: number;
  quantity: number;
}): string {
  return [
    "*PRODUCT ENQUIRY — PROTEIN HUB*",
    "",
    `Hi Protein Hub, I would like to enquire about:`,
    `• Product: ${params.brandName} ${params.productName}`,
    `• Variant: ${params.size} · ${params.flavour}`,
    `• Quantity: ${params.quantity}`,
    `• Listed Price: ${formatINR(params.price * params.quantity)}`,
    "",
    "Please confirm availability and delivery details.",
  ].join("\n");
}
