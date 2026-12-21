import { NextResponse } from "next/server";
import { connectDb } from "@/db";
import { AdminModel } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectDb();
  return NextResponse.json({ setupRequired: !(await AdminModel.exists({ emailVerified: true })) });
}
