export type AuthMode = "login" | "register" | "resend" | "forgot";
export type AuthState = { error?: string; notice?: string; email?: string; mode?: AuthMode };

export function parseEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export function parsePassword(value: unknown, newPassword: boolean): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 128) return null;
  return newPassword && value.length < 12 ? null : value;
}

export function parseSiteOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    if (
      url.protocol !== "https:" &&
      !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** Only accept a single bounded authorization code, never a token or a redirect destination. */
export function callbackCode(params: URLSearchParams): string | null {
  if (
    params.has("error") ||
    params.has("error_code") ||
    params.has("error_description") ||
    params.getAll("code").length !== 1
  )
    return null;
  const code = params.get("code");
  return code && /^[a-zA-Z0-9_-]{1,256}$/.test(code) ? code : null;
}

export const recoveryCallbackPath = "/auth/callback/recovery";
export const recoveryRequestLifetime = 3600;
export const recoveryRequestCookie = "fem-recovery-request";

export function recoveryRequest(email: string, now = Date.now()): string {
  return JSON.stringify([email, now + recoveryRequestLifetime * 1000]);
}

export function recoveryRequestEmail(value: string | undefined, now = Date.now()): string | null {
  if (!value || value.length > 1024) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length !== 2) return null;
    const [email, expires] = parsed;
    return Number.isSafeInteger(expires) &&
      expires > now &&
      expires <= now + recoveryRequestLifetime * 1000
      ? parseEmail(email)
      : null;
  } catch {
    return null;
  }
}

export const recoveryLifetime = 600;
export const recoveryCookieName = "fem-recovery";
export const recoveryCookiePath = "/auth/reset-password";

export function recoveryGrant(sessionId: unknown, now = Date.now()): string | null {
  if (typeof sessionId !== "string" || !/^[a-f0-9-]{36}$/i.test(sessionId)) return null;
  return sessionId + ":" + (now + recoveryLifetime * 1000);
}

export function validRecoveryGrant(
  value: string | undefined,
  sessionId: unknown,
  now = Date.now(),
): boolean {
  if (!value || typeof sessionId !== "string" || !/^[a-f0-9-]{36}$/i.test(sessionId)) return false;
  const [id, expires, extra] = value.split(":");
  const time = Number(expires);
  return (
    extra === undefined &&
    id === sessionId &&
    Number.isSafeInteger(time) &&
    time > now &&
    time <= now + recoveryLifetime * 1000
  );
}

export function parseAuthConfig(url: string | undefined, key: string | undefined) {
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash ||
      parsed.pathname !== "/"
    )
      return null;
    if (
      parsed.protocol !== "https:" &&
      !(parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname))
    )
      return null;
    if (!key.startsWith("sb_publishable_")) return null;
    return { url: parsed.origin, key };
  } catch {
    return null;
  }
}
