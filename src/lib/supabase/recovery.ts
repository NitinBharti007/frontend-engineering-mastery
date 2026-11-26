import "server-only";
import { cookies } from "next/headers";
import {
  recoveryCookieName,
  recoveryRequest,
  recoveryRequestCookie,
  recoveryRequestEmail,
  recoveryRequestLifetime,
  recoveryCookiePath,
  recoveryGrant,
  recoveryLifetime,
  validRecoveryGrant,
} from "@/lib/auth-model";
import { serverAuth } from "./server";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: recoveryCookiePath,
};

export async function setRecoveryRequest(email: string) {
  const store = await cookies();
  store.set(recoveryRequestCookie, recoveryRequest(email), {
    ...cookieOptions,
    path: "/auth",
    maxAge: recoveryRequestLifetime,
  });
}

export async function clearRecoveryRequest() {
  const store = await cookies();
  store.set(recoveryRequestCookie, "", { ...cookieOptions, path: "/auth", maxAge: 0 });
}

export async function readRecoveryRequest() {
  const store = await cookies();
  return recoveryRequestEmail(store.get(recoveryRequestCookie)?.value);
}

export async function clearRecoveryGrant() {
  const store = await cookies();
  store.set(recoveryCookieName, "", { ...cookieOptions, maxAge: 0 });
}

export async function beginRecovery(sessionId: unknown) {
  const grant = recoveryGrant(sessionId);
  if (!grant) return false;
  const store = await cookies();
  store.set(recoveryCookieName, grant, { ...cookieOptions, maxAge: recoveryLifetime });
  return true;
}

/** This is a workflow gate, not an independent privilege boundary.
 * Supabase still authorizes password changes using its verified session.
 */
export async function recoveryAuth() {
  const client = await serverAuth();
  if (!client) return null;
  const store = await cookies();
  const grant = store.get(recoveryCookieName)?.value;
  if (!grant) return null;
  const { data: verified, error: userError } = await client.auth.getUser();
  if (userError || !verified.user?.email_confirmed_at) return null;
  const { data, error } = await client.auth.getClaims();
  if (
    error ||
    data?.claims.sub !== verified.user.id ||
    !validRecoveryGrant(grant, data.claims.session_id)
  )
    return null;
  return client;
}
