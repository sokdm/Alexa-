import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/db";
import { AdminModel } from "@/db/schema";
import { ADMIN_COOKIE, adminCookieOptions, signAdminToken } from "@/lib/auth";
import { apiError, readJson } from "@/lib/api";
import { issuesToFields, loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

// Render environment credentials are the source of truth. Each successful sign-in
// also keeps the password hash in MongoDB for the admin account record.
export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredEmail || !configuredPassword || configuredPassword.length < 8) {
    return apiError("err.adminAuthNotConfigured", 503);
  }
  if (parsed.data.email !== configuredEmail || parsed.data.password !== configuredPassword) {
    return apiError("err.loginFailed", 401);
  }

  await connectDb();
  const passwordHash = await bcrypt.hash(configuredPassword, 12);
  const admin = await AdminModel.findOneAndUpdate(
    { role: "admin" },
    { $set: { email: configuredEmail, passwordHash, emailVerified: true } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  const token = await signAdminToken({ id: String(admin._id), email: admin.email });
  const response = NextResponse.json({ ok: true, email: admin.email });
  response.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
  return response;
}
