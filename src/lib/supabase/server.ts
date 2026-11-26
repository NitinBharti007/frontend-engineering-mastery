import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { authConfig } from "./config";

export async function serverAuth() {
  const config = authConfig();
  if (!config) return null;
  // Supabase initializes and checks token expiry using the real request-time clock.
  // Keep this outside the static/prefetch phase, even if cookies are already available.
  await connection();
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    auth: { flowType: "pkce" },
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values) => {
        try {
          values.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Rendering cannot mutate cookies; proxy refreshes the session.
        }
      },
    },
  });
}
