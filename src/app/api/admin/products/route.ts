import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getProducts, upsertProduct } from "@/lib/db";
import type { Product } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const products = getProducts({ includeUnpublished: true });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Omit<Product, "createdAt" | "updatedAt">;
    if (!body.name || !body.slug || !body.brandId || !body.categoryId) {
      return NextResponse.json(
        { error: "Name, slug, brand, and category are required" },
        { status: 400 }
      );
    }

    const product = upsertProduct(body);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
