import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/db";
import { AdminModel } from "@/db/schema";
import { ADMIN_COOKIE, adminCookieOptions, isAdminEmail, signAdminToken } from "@/lib/auth";
import { apiError, isUniqueViolation, readJson } from "@/lib/api";
import { issuesToFields, loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

// First login: when no admin exists and the email matches ADMIN_EMAIL, the typed password
// is hashed (bcrypt, 12 rounds) and becomes the permanent password.
// Later logins: the email must match ADMIN_EMAIL and the password must match the stored hash.
export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  const { email, password } = parsed.data;
  if (!isAdminEmail(email)) return apiError("err.loginFailed", 401);

  await connectDb();
  const existing = await AdminModel.findOne({ email: email.trim().toLowerCase() });
  let admin = existing;
  let created = false;

  if (!admin) {
    const anyAdmin = await AdminModel.exists({});
    if (anyAdmin) return apiError("err.loginFailed", 401);

    const passwordHash = await bcrypt.hash(password, 12);
    try {
      admin = await AdminModel.create({ email, passwordHash });
      created = true;
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      const raced = await AdminModel.findOne({ email: email.trim().toLowerCase() });
      admin = raced;
    }
  }

  if (!admin) return apiError("err.loginFailed", 401);

  if (!created) {
    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) return apiError("err.loginFailed", 401);
  }

  const token = await signAdminToken({ id: String(admin._id), email: admin.email });
  const response = NextResponse.json({ ok: true, email: admin.email, firstLogin: created });
  response.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
  return response;
}
