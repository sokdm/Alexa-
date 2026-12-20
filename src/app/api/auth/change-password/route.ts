import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/db";
import { AdminModel } from "@/db/schema";
import { apiError, readJson, requireAdmin } from "@/lib/api";
import { changePasswordSchema, issuesToFields } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const parsed = changePasswordSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  await connectDb();
  const admin = await AdminModel.findById(session.id);
  if (!admin) return apiError("err.unauthorized", 401);

  const valid = await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash);
  if (!valid) return apiError("err.invalid", 422, { currentPassword: "err.loginFailed" });

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  admin.passwordHash = passwordHash;
  await admin.save();
  return NextResponse.json({ ok: true });
}
