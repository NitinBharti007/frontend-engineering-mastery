import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import { createHmac } from "node:crypto";

const origin = "http://127.0.0.1:3917";
const supabaseUrl = "http://127.0.0.1:3918";
const key = "sb_publishable_fixture";

// Refuse to run this fixture against a real project.
assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL, supabaseUrl);
assert.equal(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, key);
assert.equal(process.env.AUTH_SITE_URL, origin);

const user = {
  id: "11111111-1111-4111-8111-111111111111",
  aud: "authenticated",
  role: "authenticated",
  email: "fixture@example.test",
  email_confirmed_at: "2026-11-01T00:00:00Z",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: {},
  created_at: "2026-11-01T00:00:00Z",
};
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
function session(expired) {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + (expired ? -60 : 3600);
  const claims = {
    sub: user.id,
    aud: user.aud,
    role: user.role,
    iss: supabaseUrl + "/auth/v1",
    session_id: "22222222-2222-4222-8222-222222222222",
    iat: expired ? now - 3660 : now - 1,
    exp,
  };
  // This key and token are test-only and are never used by a real Supabase project.
  const payload = [encode({ alg: "HS256", typ: "JWT" }), encode(claims)].join(".");
  const signature = createHmac("sha256", "local-fixture-only").update(payload).digest("base64url");
  const token = payload + "." + signature;
  return {
    access_token: token,
    refresh_token: expired ? "fixture-expired" : "fixture-refreshed",
    expires_in: 3600,
    expires_at: exp,
    token_type: "bearer",
    user,
  };
}

let refreshes = 0;
let profileReads = 0;
const refreshedTokens = new Set();
const provider = createServer((req, res) => {
  const url = new URL(req.url, supabaseUrl);
  const send = (data, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "refresh_token") {
    refreshes++;
    const refreshed = session(false);
    refreshedTokens.add("Bearer " + refreshed.access_token);
    return send(refreshed);
  }
  if (url.pathname === "/auth/v1/user" || url.pathname === "/rest/v1/learning_profiles") {
    if (!refreshedTokens.has(req.headers.authorization)) {
      return send({ message: "Missing refreshed fixture session", code: "bad_jwt" }, 401);
    }
  }
  if (url.pathname === "/auth/v1/user") return send(user);
  if (url.pathname === "/rest/v1/learning_profiles") {
    profileReads++;
    assert.equal(url.searchParams.get("user_id"), "eq." + user.id);
    const row = {
      completed_items: ["m:1"],
      study_track: "standard",
      revision: 1,
      attempt_count: 0,
    };
    return send(req.headers.accept?.includes("vnd.pgrst.object") ? row : [row]);
  }
  return send({ message: "Unexpected fixture endpoint" }, 404);
});
await new Promise((resolve, reject) => {
  provider.once("error", reject);
  provider.listen(3918, "127.0.0.1", resolve);
});

// Seed an already-expired session using @supabase/ssr 0.8.0's base64url cookie format.
// The request must go through the real SDK refresh flow before the mock returns private data.
const projectRef = new URL(supabaseUrl).hostname.split(".")[0];
const cookie = "sb-" + projectRef + "-auth-token=base64-" + encode(session(true));

let server;
let logs = "";
try {
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3917"],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
  for (const stream of [server.stdout, server.stderr]) {
    stream.on("data", (chunk) => {
      const message = chunk.toString();
      logs = (logs + message).slice(-100000);
      process.stdout.write(message);
    });
  }
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error("Production server exited early.");
    try {
      const response = await fetch(origin + "/", { signal: AbortSignal.timeout(1000) });
      await response.body?.cancel();
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // Retry while the server starts.
    }
    await delay(500);
  }
  assert.ok(ready, "Configured production server did not become ready.");
  const get = (path, headers = {}) =>
    fetch(origin + path, { headers, signal: AbortSignal.timeout(15000), redirect: "manual" });

  const auth = await get("/auth");
  assert.equal(auth.status, 200);
  const authHtml = await auth.text();
  assert.ok(authHtml.includes("Sign in") && !authHtml.includes("Accounts not configured"));

  const guest = await get("/api/learning");
  assert.deepEqual(await guest.json(), { kind: "guest" });
  assert.match(guest.headers.get("cache-control") ?? "", /no-store/);
  assert.equal(profileReads, 0);
  assert.equal(refreshes, 0);

  const account = await get("/account", { cookie });
  assert.equal(account.status, 200);
  assert.ok((await account.text()).includes(user.email));
  assert.ok(refreshes > 0, "The account request must refresh its expired session.");
  const progress = await get("/api/learning", { cookie });
  assert.equal(progress.status, 200);
  assert.deepEqual(await progress.json(), {
    kind: "account",
    userId: user.id,
    snapshot: { items: ["m:1"], track: "standard", revision: 1, attempts: 0 },
  });
  assert.match(progress.headers.get("cache-control") ?? "", /no-store/);
  assert.ok(refreshes > 0, "The expired session must exercise SDK refresh.");
  assert.ok(profileReads > 0);

  const readsBeforeGuest = profileReads;
  const guestAgain = await get("/api/learning");
  assert.deepEqual(await guestAgain.json(), { kind: "guest" });
  assert.equal(profileReads, readsBeforeGuest);
  await delay(100);
  assert.doesNotMatch(logs, /blocking-prerender-current-time|encountered the unstable value/);
  console.log("PASS configured auth, expired-session refresh, and guest/account isolation");
} finally {
  server?.kill();
  provider.closeAllConnections();
  await new Promise((resolve) => provider.close(resolve));
}
