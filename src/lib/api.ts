// Server-only helpers shared by API route handlers.
import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/shared";
import type { ProductInput } from "@/lib/validation";

export function apiError(key: string, status = 400, fields?: Record<string, string>) {
  return NextResponse.json({ error: key, ...(fields ? { fields } : {}) }, { status });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function requireAdmin() {
  return getAdminSession();
}

export function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 3 && current; depth++) {
    if (typeof current === "object" && "code" in current && (current as { code?: unknown }).code === "23505") {
      return true;
    }
    current = typeof current === "object" && current !== null && "cause" in current ? (current as { cause?: unknown }).cause : undefined;
  }
  return false;
}

export function productRowFromInput(data: ProductInput) {
  return {
    nameEs: data.nameEs,
    nameEn: data.nameEn,
    descriptionEs: data.descriptionEs ?? "",
    descriptionEn: data.descriptionEn ?? "",
    category: data.category,
    priceCents: Math.round(data.price * 100),
    compareAtCents: data.comparePrice ? Math.round(data.comparePrice * 100) : null,
    sku: data.sku,
    stockQuantity: data.stockQuantity,
    stockOverride: data.stockOverride,
    sizes: data.sizes ?? [],
    colors: data.colors ?? [],
    images: (data.images ?? []).map((image) => ({ url: image.url, publicId: image.publicId ?? null })),
    featured: data.featured,
    active: data.active,
    updatedAt: new Date(),
  };
}

export async function uniqueSlug(base: string): Promise<string> {
  const root = slugify(base) || "producto";
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = attempt === 0 ? root : `${root}-${randomBytes(2).toString("hex")}`;
    const [existing] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, candidate))
      .limit(1);
    if (!existing) return candidate;
  }
  return `${root}-${randomBytes(4).toString("hex")}`;
}
