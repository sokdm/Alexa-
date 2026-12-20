// Server-only data access: product queries, filters, and store settings.
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { products, settings, type Product, type Settings } from "@/db/schema";
import {
  digitsOnly,
  getStockStatus,
  normalizeText,
  SITE,
  type ProductView,
  type StockOverride,
} from "@/lib/shared";

export type ProductQuery = {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  availability?: "all" | "available" | "in_stock" | "low_stock" | "out_of_stock";
  sort?: "newest" | "price_asc" | "price_desc" | "name_asc";
  includeInactive?: boolean;
  limit?: number;
};

export function toProductView(row: Product): ProductView {
  const stockOverride = row.stockOverride as StockOverride;
  return {
    id: row.id,
    slug: row.slug,
    nameEs: row.nameEs,
    nameEn: row.nameEn,
    descriptionEs: row.descriptionEs,
    descriptionEn: row.descriptionEn,
    category: row.category,
    priceCents: row.priceCents,
    compareAtCents: row.compareAtCents,
    sku: row.sku,
    stockQuantity: row.stockQuantity,
    stockOverride,
    stockStatus: getStockStatus(row.stockQuantity, stockOverride),
    sizes: row.sizes ?? [],
    colors: row.colors ?? [],
    images: (row.images ?? []).map((img) => ({ url: img.url, publicId: img.publicId ?? null })),
    featured: row.featured,
    active: row.active,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listProducts(query: ProductQuery = {}): Promise<ProductView[]> {
  const rows = await db.select().from(products).orderBy(desc(products.createdAt));
  let list = rows.map(toProductView);

  if (!query.includeInactive) list = list.filter((p) => p.active);

  if (query.q) {
    const needle = normalizeText(query.q);
    list = list.filter((p) =>
      normalizeText([p.nameEs, p.nameEn, p.sku, p.descriptionEs, p.descriptionEn].join(" ")).includes(needle),
    );
  }
  if (query.category) list = list.filter((p) => p.category === query.category);
  if (query.min != null) list = list.filter((p) => p.priceCents >= query.min! * 100);
  if (query.max != null) list = list.filter((p) => p.priceCents <= query.max! * 100);

  if (query.availability === "available") {
    list = list.filter((p) => p.stockStatus !== "out_of_stock");
  } else if (query.availability && query.availability !== "all") {
    list = list.filter((p) => p.stockStatus === query.availability);
  }

  switch (query.sort) {
    case "price_asc":
      list.sort((a, b) => a.priceCents - b.priceCents);
      break;
    case "price_desc":
      list.sort((a, b) => b.priceCents - a.priceCents);
      break;
    case "name_asc":
      list.sort((a, b) => a.nameEn.localeCompare(b.nameEn));
      break;
    default:
      break;
  }

  if (query.limit) list = list.slice(0, query.limit);
  return list;
}

export async function getProductBySlug(slug: string): Promise<ProductView | null> {
  const [row] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return row ? toProductView(row) : null;
}

export async function getProductById(id: string): Promise<ProductView | null> {
  const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return row ? toProductView(row) : null;
}

export function parseProductQuery(params: Record<string, string | string[] | undefined>): ProductQuery {
  const read = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const num = (value: string | undefined) => {
    if (!value) return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
  };
  const availability = read("availability");
  const sort = read("sort");
  return {
    q: read("q")?.slice(0, 100) || undefined,
    category: read("category") || undefined,
    min: num(read("min")),
    max: num(read("max")),
    availability: ["available", "in_stock", "low_stock", "out_of_stock"].includes(availability ?? "")
      ? (availability as ProductQuery["availability"])
      : "all",
    sort: ["price_asc", "price_desc", "name_asc"].includes(sort ?? "")
      ? (sort as ProductQuery["sort"])
      : "newest",
  };
}

export async function getSettings(): Promise<Settings> {
  try {
    const [existing] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
    if (existing) return existing;
    const [created] = await db
      .insert(settings)
      .values({ id: 1, whatsappNumber: digitsOnly(SITE.whatsappFallback) })
      .onConflictDoNothing()
      .returning();
    if (created) return created;
    const [again] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
    if (again) return again;
  } catch {
    // Fall through to defaults so public pages still render if the database is unavailable.
  }
  return {
    id: 1,
    whatsappNumber: digitsOnly(SITE.whatsappFallback),
    announcementEs: "",
    announcementEn: "",
    updatedAt: new Date(),
  };
}

export { and, asc };
