import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { apiError, requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return apiError("err.notFound", 404);

  const [deleted] = await db.delete(orders).where(eq(orders.id, id)).returning({ id: orders.id });
  if (!deleted) return apiError("err.notFound", 404);
  return NextResponse.json({ ok: true });
}
