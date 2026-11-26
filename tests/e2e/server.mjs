import { createServer } from "node:http";
import { createHmac, randomUUID } from "node:crypto";
import { spawn } from "node:child_process";

const providerUrl = "http://127.0.0.1:3922";
const appUrl = "http://127.0.0.1:3921";
const users = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222"].map(
  (id, index) => ({
    id,
    aud: "authenticated",
    role: "authenticated",
    email: "learner" + (index + 1) + "@example.test",
    email_confirmed_at: "2026-01-01T00:00:00Z",
    created_at: "2026-01-01T00:00:00Z",
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: {},
  }),
);
const tokens = new Map();
const profiles = new Map();
const receipts = new Set();
function issue(user) {
  const now = Math.floor(Date.now() / 1000);
  const encode = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
  const payload = [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({
      sub: user.id,
      aud: "authenticated",
      role: "authenticated",
      iss: providerUrl + "/auth/v1",
      session_id: randomUUID(),
      iat: now,
      exp: now + 3600,
    }),
  ].join(".");
  const access_token =
    payload +
    "." +
    createHmac("sha256", "browser-fixture-only").update(payload).digest("base64url");
  tokens.set("Bearer " + access_token, user);
  return {
    access_token,
    refresh_token: "fixture-" + user.id,
    expires_in: 3600,
    expires_at: now + 3600,
    token_type: "bearer",
    user,
  };
}
const provider = createServer(async (req, res) => {
  const url = new URL(req.url, providerUrl);
  const send = (body, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  try {
    // Test-runner-only reset; the provider is bound to loopback, never deployed.
    if (url.pathname === "/__fixture/reset" && req.method === "POST") {
      if (req.headers["x-fem-fixture"] !== "reset") return send({}, 403);
      tokens.clear();
      profiles.clear();
      receipts.clear();
      return send({ reset: true });
    }
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    if (url.pathname === "/auth/v1/token") {
      const user = users.find(
        (u) => u.email === body.email && body.password === "fixture-password-123",
      );
      return user
        ? send(issue(user))
        : send({ code: "invalid_credentials", message: "Invalid credentials" }, 400);
    }
    const user = tokens.get(req.headers.authorization);
    if (!user) return send({ code: "bad_jwt", message: "Unauthorized fixture request" }, 401);
    if (url.pathname === "/auth/v1/user") return send(user);
    if (url.pathname === "/auth/v1/logout") {
      tokens.delete(req.headers.authorization);
      return send({});
    }
    if (url.pathname === "/rest/v1/learning_profiles") {
      if (url.searchParams.get("user_id") !== "eq." + user.id) return send({}, 403);
      const row = profiles.get(user.id);
      return send(row ? [row] : []);
    }
    if (url.pathname === "/rest/v1/rpc/fem_apply_learning_patch") {
      const row = profiles.get(user.id) ?? {
        completed_items: [],
        study_track: "intensive",
        revision: 0,
        attempt_count: 0,
      };
      const receipt = user.id + ":" + body.p_operation_id;
      if (receipts.has(receipt)) return send({ status: "applied", snapshot: row });
      if (body.p_reset && body.p_expected_revision !== row.revision)
        return send({ status: "conflict", snapshot: row });
      const items = new Set(body.p_reset ? [] : row.completed_items);
      for (const item of body.p_add) items.add(item);
      for (const item of body.p_remove) items.delete(item);
      if (body.p_passed) items.add("a:" + body.p_activity_id);
      const next = {
        completed_items: [...items].sort(),
        study_track: body.p_track ?? row.study_track,
        revision: row.revision + 1,
        attempt_count: row.attempt_count + Number(Boolean(body.p_activity_id)),
      };
      profiles.set(user.id, next);
      receipts.add(receipt);
      return send({ status: "applied", snapshot: next });
    }
    return send({ message: "Unknown fixture endpoint" }, 404);
  } catch {
    return send({ message: "Invalid fixture request" }, 400);
  }
});
await new Promise((resolve, reject) => {
  provider.once("error", reject);
  provider.listen(3922, "127.0.0.1", resolve);
});
const env = {
  ...process.env,
  NEXT_PUBLIC_SUPABASE_URL: providerUrl,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture",
  AUTH_SITE_URL: appUrl,
  NEXT_TELEMETRY_DISABLED: "1",
};
const args = ["node_modules/next/dist/bin/next"];
let child;
const stop = () => {
  child?.kill();
  provider.closeAllConnections();
  provider.close();
};
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
function run(command) {
  return new Promise((resolve, reject) => {
    child = spawn(process.execPath, [...args, ...command], { env, stdio: "inherit" });
    child.once("error", reject);
    child.once("exit", (code) =>
      code === 0 ? resolve() : reject(new Error("Next exited: " + code)),
    );
  });
}
try {
  await run(["build"]);
  await run(["start", "--hostname", "127.0.0.1", "--port", "3921"]);
} finally {
  stop();
}
