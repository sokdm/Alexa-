import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { apiError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiError("err.unauthorized", 401);
  return NextResponse.json({ admin: { id: session.id, email: session.email } });
}
