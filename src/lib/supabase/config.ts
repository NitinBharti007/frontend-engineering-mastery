import { parseAuthConfig, parseSiteOrigin } from "../auth-model";
import { deploymentPolicy } from "../deployment-model";

export function authConfig() {
  if (!deploymentPolicy(process.env).accounts) return null;
  return parseAuthConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function authSiteOrigin() {
  if (!deploymentPolicy(process.env).accounts) return null;
  return parseSiteOrigin(
    process.env.AUTH_SITE_URL ??
      (process.env.NODE_ENV === "development" ? "http://localhost:3000" : undefined),
  );
}
