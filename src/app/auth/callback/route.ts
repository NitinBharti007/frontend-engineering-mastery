import { NextResponse, type NextRequest } from "next/server";
import { callbackCode } from "@/lib/auth-model";
import { serverAuth } from "@/lib/supabase/server";
import { beginRecovery, clearRecoveryGrant } from "@/lib/supabase/recovery";

type Destination = "/account" | "/auth/reset-password" | "/auth/link-error";

function finish(location: Destination) {
  // Fixed relative Location values avoid trusting Host, forwarded headers or user-supplied next URLs.
  return new NextResponse(null, {
    status: 303,
    headers: { Location: location, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}

export async function GET(request: NextRequest) {
  const code = callbackCode(request.nextUrl.searchParams);
  if (!code) return finish("/auth/link-error");
  const client = await serverAuth();
  if (!client) return finish("/auth/link-error");

  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data.session || !data.user) return finish("/auth/link-error");
  await clearRecoveryGrant();

  // redirectType comes from the SDK's stored PKCE verifier, never from a query parameter.
  if (data.redirectType === "recovery") {
    const { data: verified, error: claimsError } = await client.auth.getClaims(data.session.access_token);
    if (claimsError || verified?.claims.sub !== data.user.id || !(await beginRecovery(verified.claims.session_id))) {
      await client.auth.signOut({ scope: "local" });
      return finish("/auth/link-error");
    }
    return finish("/auth/reset-password");
  }
  return finish("/account");
}
