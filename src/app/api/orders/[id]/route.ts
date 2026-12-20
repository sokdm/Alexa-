import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/db";
import { OrderModel } from "@/db/schema";
import { apiError, requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const { id } = await params;
  if (!z.string().regex(/^[a-f\d]{24}$/i).safeParse(id).success) return apiError("err.notFound", 404);

  await connectDb();
  const deleted = await OrderModel.findByIdAndDelete(id);
  if (!deleted) return apiError("err.notFound", 404);
  return NextResponse.json({ ok: true });
}
