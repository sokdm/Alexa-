import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { getSettings } from "@/lib/data";
import { apiError, readJson, requireAdmin } from "@/lib/api";
import { issuesToFields, settingsSchema } from "@/lib/validation";
import { digitsOnly } from "@/lib/shared";

export const dynamic = "force-dynamic";

function publicSettings(row: Awaited<ReturnType<typeof getSettings>>) {
  return {
    whatsappNumber: row.whatsappNumber,
    announcementEs: row.announcementEs,
    announcementEn: row.announcementEn,
  };
}

export async function GET() {
  return NextResponse.json({ settings: publicSettings(await getSettings()) });
}

export async function PUT(request: Request) {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const parsed = settingsSchema.safeParse(await readJson(request));
  if (!parsed.success) return apiError("err.invalid", 422, issuesToFields(parsed.error.issues));

  const whatsappNumber = digitsOnly(parsed.data.whatsappNumber);
  if (whatsappNumber.length < 10) return apiError("err.invalid", 422, { whatsappNumber: "err.phone" });

  await getSettings();
  const [row] = await db
    .update(settings)
    .set({
      whatsappNumber,
      announcementEs: parsed.data.announcementEs ?? "",
      announcementEn: parsed.data.announcementEn ?? "",
      updatedAt: new Date(),
    })
    .where(eq(settings.id, 1))
    .returning();

  return NextResponse.json({ settings: publicSettings(row) });
}
