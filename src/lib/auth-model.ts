export type AuthMode = "login" | "register" | "confirm" | "forgot" | "recover";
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

export function parseCode(value: unknown): string | null {
  return typeof value === "string" && /^\d{6}$/.test(value.trim()) ? value.trim() : null;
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
