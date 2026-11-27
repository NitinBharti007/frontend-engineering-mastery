import { NextResponse } from "next/server";

export function GET() {
  // Liveness only; never expose account, deployment or environment data.
  return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
