import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/db";
import { AdminModel } from "@/db/schema";
import { ADMIN_COOKIE, adminCookieOptions, signAdminToken } from "@/lib/auth";
import { apiError, readJson } from "@/lib/api";
import { issuesToFields, loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

// After one-time email verification, admin logins use the saved email/password only.
export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  await connectDb();
  const admin = await AdminModel.findOne({ email: parsed.data.email, emailVerified: true });
  if (!admin || !(await bcrypt.compare(parsed.data.password, admin.passwordHash))) {
    return apiError("err.loginFailed", 401);
  }

  const token = await signAdminToken({ id: String(admin._id), email: admin.email });
  const response = NextResponse.json({ ok: true, email: admin.email });
  response.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
  return response;
}
