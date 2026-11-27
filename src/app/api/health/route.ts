import { connection, NextResponse } from "next/server";

export async function GET() {
  await connection();
  // Liveness only; never expose account, deployment or environment data.
  return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
