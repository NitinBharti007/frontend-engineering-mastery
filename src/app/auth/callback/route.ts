import type { NextRequest } from "next/server";
import { handleEmailCallback } from "@/lib/supabase/email-callback";

export function GET(request: NextRequest) {
  return handleEmailCallback(request, false);
}
