import { connectDb } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  let database: "ok" | "error" = "ok";
  try {
    await connectDb();
  } catch {
    database = "error";
  }
  return Response.json({ ok: true, status: "ok", database });
}
