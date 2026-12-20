import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getProductById, toProductView } from "@/lib/data";
import {
  apiError,
  isUniqueViolation,
  productRowFromInput,
  readJson,
  requireAdmin,
  uniqueSlug,
} from "@/lib/api";
import { issuesToFields, productSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };
const idSchema = z.string().uuid();

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return apiError("err.notFound", 404);

  const product = await getProductById(id);
  if (!product) return apiError("err.notFound", 404);

  const session = await requireAdmin();
  if (!product.active && !session) return apiError("err.notFound", 404);

  return NextResponse.json({ product });
}

export async function PUT(request: Request, { params }: Context) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return apiError("err.notFound", 404);

  const parsed = productSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  try {
    const [row] = await db
      .update(products)
      .set(productRowFromInput(parsed.data))
      .where(eq(products.id, id))
      .returning();
    if (!row) return apiError("err.notFound", 404);
    return NextResponse.json({ product: toProductView(row) });
  } catch (error) {
    if (isUniqueViolation(error)) return apiError("err.invalid", 409, { sku: "err.invalid" });
    throw error;
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return apiError("err.notFound", 404);

  const [deleted] = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
  if (!deleted) return apiError("err.notFound", 404);
  return NextResponse.json({ ok: true });
}

// POST on a product duplicates it as a hidden draft with a new SKU and slug.
export async function POST(_request: Request, { params }: Context) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return apiError("err.notFound", 404);

  const [source] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!source) return apiError("err.notFound", 404);

  const suffix = randomBytes(2).toString("hex").toUpperCase();
  const slug = await uniqueSlug(`${source.slug}-copy`);
  try {
    const [row] = await db
      .insert(products)
      .values({
        slug,
        sku: `${source.sku}-COPY-${suffix}`,
        nameEs: `${source.nameEs} (copia)`,
        nameEn: `${source.nameEn} (copy)`,
        descriptionEs: source.descriptionEs,
        descriptionEn: source.descriptionEn,
        category: source.category,
        priceCents: source.priceCents,
        compareAtCents: source.compareAtCents,
        stockQuantity: source.stockQuantity,
        stockOverride: source.stockOverride,
        sizes: source.sizes,
        colors: source.colors,
        images: source.images,
        featured: false,
        active: false,
      })
      .returning();
    return NextResponse.json({ product: toProductView(row) }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) return apiError("err.invalid", 409);
    throw error;
  }
}
