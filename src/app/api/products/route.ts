import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { listProducts, parseProductQuery, toProductView } from "@/lib/data";
import { apiError, isUniqueViolation, productRowFromInput, readJson, requireAdmin, uniqueSlug } from "@/lib/api";
import { issuesToFields, productSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());
  const session = await requireAdmin();
  const includeInactive = Boolean(session) && url.searchParams.get("admin") === "1";
  const list = await listProducts({ ...parseProductQuery(params), includeInactive });
  return NextResponse.json({ products: list });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const parsed = productSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  try {
    const slug = await uniqueSlug(parsed.data.nameEn || parsed.data.nameEs);
    const [row] = await db
      .insert(products)
      .values({ ...productRowFromInput(parsed.data), slug })
      .returning();
    return NextResponse.json({ product: toProductView(row) }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) return apiError("err.invalid", 409, { sku: "err.invalid" });
    throw error;
  }
}
