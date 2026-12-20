import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { apiError, requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";

const FOLDER = "tipicos-alexa/products";

// Returns a signed upload payload. The browser then uploads the file straight to Cloudinary,
// so large phone photos never pass through this server.
export async function GET() {
  const session = await requireAdmin();
  if (!session) return apiError("err.unauthorized", 401);

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return apiError("err.notConfigured", 503);

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha1")
    .update(`folder=${FOLDER}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex");

  return NextResponse.json({ cloudName, apiKey, timestamp, folder: FOLDER, signature });
}
