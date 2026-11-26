import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { chapters, chapterHref } from "../src/lib/curriculum.ts";

const port = 3917;
const origin = "http://127.0.0.1:" + port;
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)],
  { stdio: "inherit" },
);
let spawnError;
server.on("error", (error) => {
  spawnError = error;
});

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (spawnError) throw spawnError;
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
  assert.ok(ready, "Production server did not become ready.");
  for (const chapter of chapters) {
    const response = await fetch(origin + chapterHref(chapter), {
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 200, chapterHref(chapter));
    const html = await response.text();
    assert.ok(html.includes(chapter.title), chapter.title);
    assert.ok(!html.includes("NEXT_HTTP_ERROR_FALLBACK;404"), chapterHref(chapter));
    console.log("PASS", chapterHref(chapter));
  }
  const missing = await fetch(origin + "/learn/invalid-chapter-for-smoke-test", {
    signal: AbortSignal.timeout(15000),
  });
  const html = await missing.text();
  // A streamed not-found response may retain the already-sent 200 status.
  assert.ok(
    missing.status === 404 ||
      (missing.status === 200 && html.includes('name="robots" content="noindex"')),
    "Unknown chapter must render the not-found response.",
  );
  console.log("PASS unknown chapter", missing.status);
  const auth = await fetch(origin + "/auth", { signal: AbortSignal.timeout(15000) });
  assert.equal(auth.status, 200);
  assert.ok((await auth.text()).includes("Continue as guest"));
  const account = await fetch(origin + "/account", {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  const accountHtml = await account.text();
  assert.ok(
    (account.status >= 300 &&
      account.status < 400 &&
      account.headers.get("location")?.includes("/auth")) ||
      (account.status === 200 &&
        accountHtml.includes("NEXT_REDIRECT") &&
        accountHtml.includes("/auth")),
    "Guest account access must redirect to auth.",
  );
  assert.ok(!accountHtml.includes("Account details"));
  console.log("PASS guest auth and account protection");
  for (const path of [
    "/auth/callback",
    "/auth/callback?code=invalid&next=https://example.com",
    "/auth/callback/recovery",
    "/auth/callback/recovery?code=invalid",
    "/auth/reset-password",
  ]) {
    const response = await fetch(origin + path, {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    const html = await response.text();
    const location = response.headers.get("location");
    assert.ok(
      (response.status >= 300 && response.status < 400 && location === "/auth/link-error") ||
        (response.status === 200 &&
          html.includes("NEXT_REDIRECT") &&
          html.includes("/auth/link-error")),
      "Invalid or unauthorized flow: " + path,
    );
    assert.ok(!html.includes("Set a new password"));
    console.log("PASS rejected auth route", path);
  }
} finally {
  server.kill();
}
