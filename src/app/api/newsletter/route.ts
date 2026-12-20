import { NextResponse } from "next/server";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { apiError, readJson } from "@/lib/api";
import { issuesToFields, newsletterSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const parsed = newsletterSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  await db
    .insert(newsletterSubscribers)
    .values({ email: parsed.data.email, locale: parsed.data.locale })
    .onConflictDoNothing();

  return NextResponse.json({ ok: true }, { status: 201 });
}
