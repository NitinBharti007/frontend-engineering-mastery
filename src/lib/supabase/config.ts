import { parseAuthConfig, parseSiteOrigin } from "../auth-model";

export function authConfig() {
  return parseAuthConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function authSiteOrigin() {
  return parseSiteOrigin(
    process.env.AUTH_SITE_URL ??
      (process.env.NODE_ENV === "development" ? "http://localhost:3000" : undefined),
  );
}
