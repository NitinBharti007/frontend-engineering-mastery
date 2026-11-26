import assert from "node:assert/strict";
import { test } from "node:test";
import { createServerClient } from "@supabase/ssr";

test("installed SDK sends PKCE challenges for signup, resend and recovery", async () => {
  const calls = [];
  const jar = new Map();
  const client = createServerClient("https://example.supabase.co", "sb_publishable_fixture", {
    auth: { flowType: "pkce", autoRefreshToken: false, detectSessionInUrl: false },
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (values) => {
        for (const { name, value } of values) jar.set(name, value);
      },
    },
    global: {
      fetch: async (input, init) => {
        const url = new URL(typeof input === "string" ? input : (input.url ?? input.href));
        calls.push({
          path: url.pathname,
          redirect: url.searchParams.get("redirect_to"),
          body: JSON.parse(init?.body ?? "{}"),
        });
        return new Response(
          JSON.stringify({ id: "fixture", email: "test@example.com", identities: [] }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  });
  const email = "test@example.com";
  const emailRedirectTo = "http://localhost:3000/auth/callback";
  await client.auth.signUp({
    email,
    password: "fixture-password-123",
    options: { emailRedirectTo },
  });
  await client.auth.resend({ type: "signup", email, options: { emailRedirectTo } });
  const recoveryRedirect = emailRedirectTo + "/recovery";
  await client.auth.resetPasswordForEmail(email, { redirectTo: recoveryRedirect });
  for (const endpoint of ["/auth/v1/signup", "/auth/v1/resend", "/auth/v1/recover"]) {
    const call = calls.find(({ path }) => path === endpoint);
    assert.ok(call, endpoint);
    assert.equal(call.redirect, endpoint.endsWith("/recover") ? recoveryRedirect : emailRedirectTo);
    assert.equal(typeof call.body.code_challenge, "string", endpoint);
    assert.ok(call.body.code_challenge.length >= 43, endpoint);
    assert.equal(call.body.code_challenge_method, "s256", endpoint);
  }
});
