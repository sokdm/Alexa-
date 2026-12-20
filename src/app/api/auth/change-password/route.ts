import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { apiError, readJson, requireAdmin } from "@/lib/api";
import { changePasswordSchema, issuesToFields } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const parsed = changePasswordSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  const [admin] = await db.select().from(admins).where(eq(admins.id, session.id)).limit(1);
  if (!admin) return apiError("err.unauthorized", 401);

  const valid = await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash);
  if (!valid) return apiError("err.invalid", 422, { currentPassword: "err.loginFailed" });

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await db.update(admins).set({ passwordHash, updatedAt: new Date() }).where(eq(admins.id, admin.id));
  return NextResponse.json({ ok: true });
}
