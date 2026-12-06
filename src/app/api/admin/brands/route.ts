import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getBrands, upsertBrand } from "@/lib/db";
import type { Brand } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ brands: getBrands() });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Omit<Brand, "productCount">;
    if (!body.name || !body.slug) {
      return NextResponse.json({ error: "Name and slug are required" }, { status: 400 });
    }
    const id = body.id?.trim() || `brand-${Date.now()}`;
    const brand = upsertBrand({
      id,
      name: body.name.trim(),
      slug: body.slug.trim(),
      description: body.description ?? "",
      country: body.country ?? "",
      featured: Boolean(body.featured),
    });
    return NextResponse.json({ brand });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save brand";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
