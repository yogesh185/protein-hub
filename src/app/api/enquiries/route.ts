import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createEnquiry, getEnquiries } from "@/lib/db";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ enquiries: getEnquiries() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      phone?: string;
      city?: string;
      deliveryType?: string;
      address?: string;
      itemsSummary?: string;
      subtotal?: number;
    };
    const enquiry = createEnquiry({
      customerName: body.customerName || "Guest",
      phone: body.phone || "",
      city: body.city || "Bhopal",
      deliveryType: body.deliveryType || "bhopal-local",
      address: body.address || "",
      itemsSummary: body.itemsSummary || "",
      subtotal: Number(body.subtotal ?? 0),
    });
    return NextResponse.json({ enquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to log enquiry" }, { status: 400 });
  }
}
