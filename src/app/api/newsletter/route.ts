import { NextResponse } from "next/server";
import { connectDb } from "@/db";
import { NewsletterSubscriberModel } from "@/db/schema";
import { apiError, readJson } from "@/lib/api";
import { issuesToFields, newsletterSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const parsed = newsletterSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  await connectDb();
  await NewsletterSubscriberModel.updateOne(
    { email: parsed.data.email },
    { $setOnInsert: { email: parsed.data.email, locale: parsed.data.locale } },
    { upsert: true },
  );

  return NextResponse.json({ ok: true }, { status: 201 });
}
