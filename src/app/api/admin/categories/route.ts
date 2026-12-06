import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCategories, upsertCategory } from "@/lib/db";
import type { Category } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ categories: getCategories() });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Omit<Category, "productCount">;
    if (!body.name || !body.slug) {
      return NextResponse.json({ error: "Name and slug are required" }, { status: 400 });
    }
    const id = body.id?.trim() || `cat-${Date.now()}`;
    const category = upsertCategory({
      id,
      name: body.name.trim(),
      slug: body.slug.trim(),
      description: body.description ?? "",
      icon: body.icon || "package",
      sortOrder: Number(body.sortOrder ?? 10),
    });
    return NextResponse.json({ category });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save category";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
