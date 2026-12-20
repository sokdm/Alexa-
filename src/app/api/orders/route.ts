import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { CheckoutError, createOrderFromCheckout } from "@/lib/orders";
import { apiError, requireAdmin, readJson } from "@/lib/api";
import { checkoutSchema, issuesToFields } from "@/lib/validation";

export const dynamic = "force-dynamic";

// Admin: list every order received from checkout.
export async function GET() {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(500);
  return NextResponse.json({
    orders: rows.map((order) => ({ ...order, createdAt: order.createdAt.toISOString() })),
  });
}

// Public: validate the cart against live catalog data, save the order, and return the WhatsApp link.
export async function POST(request: Request) {
  const parsed = checkoutSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  try {
    const { order, whatsappUrl } = await createOrderFromCheckout(parsed.data);
    return NextResponse.json({ id: order.id, code: order.code, whatsappUrl }, { status: 201 });
  } catch (error) {
    if (error instanceof CheckoutError) return apiError(error.key, 409);
    throw error;
  }
}
