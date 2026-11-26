import { parseAuthConfig } from "../auth-model";

export function authConfig() {
  return parseAuthConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
