import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/db";
import { AdminModel, AdminOtpModel } from "@/db/schema";
import { sendAdminOtp } from "@/lib/mailer";
import { apiError, readJson } from "@/lib/api";
import { adminOtpRequestSchema, issuesToFields } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const parsed = adminOtpRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  await connectDb();
  const email = parsed.data.email;
  const verifiedAdmin = await AdminModel.findOne({ emailVerified: true });
  if (verifiedAdmin && verifiedAdmin.email !== email) return apiError("err.loginFailed", 409);
  const pending = await AdminOtpModel.findOne({ email });
  if (pending && Date.now() - pending.lastSentAt.getTime() < 60_000) {
    return apiError("err.otpWait", 429);
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await AdminOtpModel.findOneAndUpdate(
    { email },
    { $set: { passwordHash, codeHash: await bcrypt.hash(code, 10), expiresAt: new Date(Date.now() + 10 * 60_000), lastSentAt: new Date(), attempts: 0 } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  try {
    await sendAdminOtp(email, code);
  } catch (error) {
    await AdminOtpModel.deleteOne({ email });
    console.error("Failed to send admin verification email", error);
    return apiError("err.mail", 503);
  }
  return NextResponse.json({ ok: true });
}
