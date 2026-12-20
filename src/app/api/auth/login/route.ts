import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { admins } from "@/db/schema";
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

  const [existing] = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
  let admin = existing;
  let created = false;

  if (!admin) {
    const [anyAdmin] = await db.select({ id: admins.id }).from(admins).limit(1);
    if (anyAdmin) return apiError("err.loginFailed", 401);

    const passwordHash = await bcrypt.hash(password, 12);
    try {
      [admin] = await db.insert(admins).values({ email, passwordHash }).returning();
      created = true;
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      const [raced] = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
      admin = raced;
    }
  }

  if (!admin) return apiError("err.loginFailed", 401);

  if (!created) {
    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) return apiError("err.loginFailed", 401);
  }

  const token = await signAdminToken({ id: admin.id, email: admin.email });
  const response = NextResponse.json({ ok: true, email: admin.email, firstLogin: created });
  response.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
  return response;
}
