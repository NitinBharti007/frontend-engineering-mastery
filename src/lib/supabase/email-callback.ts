import "server-only";
import { connection, NextResponse, type NextRequest } from "next/server";
import { callbackCode, parseEmail } from "@/lib/auth-model";
import { serverAuth } from "./server";
import {
  beginRecovery,
  clearRecoveryGrant,
  clearRecoveryRequest,
  readRecoveryRequest,
} from "./recovery";

type Destination = "/account" | "/auth/reset-password" | "/auth/link-error";

function finish(location: Destination) {
  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: location,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}

/** Both route handlers select a fixed purpose, never an untrusted URL parameter. */
export async function handleEmailCallback(request: NextRequest, recovery: boolean) {
  await connection();
  const code = callbackCode(request.nextUrl.searchParams);
  if (!code) return finish("/auth/link-error");
  const expectedEmail = await readRecoveryRequest();
  if (recovery !== Boolean(expectedEmail)) return finish("/auth/link-error");
  const client = await serverAuth();
  if (!client) return finish("/auth/link-error");
  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data.session || !data.user) return finish("/auth/link-error");

  await clearRecoveryGrant();
  await clearRecoveryRequest();
  if (!recovery) return finish("/account");

  const { data: verified, error: claimsError } = await client.auth.getClaims(
    data.session.access_token,
  );
  if (
    claimsError ||
    !data.user.email_confirmed_at ||
    parseEmail(data.user.email) !== expectedEmail ||
    verified?.claims.sub !== data.user.id ||
    !(await beginRecovery(verified.claims.session_id))
  ) {
    await client.auth.signOut({ scope: "local" });
    return finish("/auth/link-error");
  }
  return finish("/auth/reset-password");
}
