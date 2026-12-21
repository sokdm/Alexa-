import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/db";
import { AdminModel, AdminOtpModel } from "@/db/schema";
import { ADMIN_COOKIE, adminCookieOptions, signAdminToken } from "@/lib/auth";
import { apiError, isUniqueViolation, readJson } from "@/lib/api";
import { adminOtpVerifySchema, issuesToFields } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const parsed = adminOtpVerifySchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  await connectDb();
  if (await AdminModel.exists({ emailVerified: true })) return apiError("err.loginFailed", 409);

  const pending = await AdminOtpModel.findOne({ email: parsed.data.email });
  if (!pending || pending.expiresAt.getTime() < Date.now() || pending.attempts >= 5) {
    return apiError("err.otpInvalid", 401);
  }
  if (!(await bcrypt.compare(parsed.data.code, pending.codeHash))) {
    pending.attempts += 1;
    await pending.save();
    return apiError("err.otpInvalid", 401);
  }

  let admin;
  try {
    const unverifiedAdmin = await AdminModel.findOneAndUpdate(
      { emailVerified: { $ne: true } },
      { $set: { role: "admin", email: pending.email, passwordHash: pending.passwordHash, emailVerified: true } },
      { new: true },
    );
    if (unverifiedAdmin) {
      admin = unverifiedAdmin;
    } else {
      admin = await AdminModel.create({ email: pending.email, passwordHash: pending.passwordHash, emailVerified: true });
    }
    await AdminOtpModel.deleteOne({ _id: pending._id });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    return apiError("err.loginFailed", 409);
  }

  const token = await signAdminToken({ id: String(admin._id), email: admin.email });
  const response = NextResponse.json({ ok: true, email: admin.email });
  response.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
  return response;
}
