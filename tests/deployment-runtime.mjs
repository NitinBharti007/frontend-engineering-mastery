import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { JSDOM } from "jsdom";
import { chapters, chapterHref } from "../src/lib/curriculum.ts";

const port = 3919;
const origin = "http://127.0.0.1:" + port;
const canonical = "https://example.test";
const production = process.env.VERCEL_ENV === "production";
assert.ok(production || process.env.VERCEL_ENV === "preview");
assert.equal(process.env.SITE_URL, canonical);
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)],
  { stdio: "inherit" },
);

async function get(path) {
  const response = await fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(response.status, 200, path);
  return response;
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error("Deployment fixture exited early.");
    try {
      const response = await fetch(origin + "/api/health", { signal: AbortSignal.timeout(1000) });
      ready = response.ok;
      await response.body?.cancel();
      if (ready) break;
    } catch {
      // Wait for the loopback fixture to start.
    }
    await delay(500);
  }
  assert.ok(ready, "Deployment fixture did not start.");

  const routes = ["/", "/learn", "/roadmap", "/interviews", ...chapters.map(chapterHref)];
  for (const path of routes) {
    const response = await get(path);
    const html = await response.text();
    // Compare canonical URL semantics, not serializer-specific HTML or the root slash.
    const dom = new JSDOM(html);
    const links = dom.window.document.querySelectorAll('link[rel="canonical"]');
    assert.equal(links.length, 1, "Expected exactly one canonical link: " + path);
    const href = links[0].getAttribute("href");
    assert.ok(href, "Missing canonical href: " + path);
    assert.equal(new URL(href).href, new URL(path, canonical).href, "Canonical: " + path);
    if (path === "/") {
      const icon = dom.window.document.querySelector('link[rel="icon"]');
      assert.equal(new URL(icon?.getAttribute("href"), canonical).pathname, "/favicon.ico");
      const preview = dom.window.document.querySelector('meta[property="og:image"]');
      assert.equal(
        new URL(preview?.getAttribute("content"), canonical).pathname,
        "/opengraph-image",
      );
      assert.equal(
        dom.window.document.querySelector('meta[name="twitter:card"]')?.getAttribute("content"),
        "summary_large_image",
      );
    }
    dom.window.close();
    assert.equal(/name="robots" content="[^"]*noindex/.test(html), !production, path);
    if (!production) assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/);
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    console.log("PASS metadata", path);
  }

  // Retired Coding Lab bookmarks must redirect to the published handbook.
  const legacy = await fetch(origin + "/playground", {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(legacy.status, 307, "Legacy coding lab must redirect");
  assert.equal(new URL(legacy.headers.get("location"), origin).href, origin + "/learn");
  await legacy.body?.cancel();
  console.log("PASS legacy coding lab redirect");

  // Module-specific practice remains accessible but is not a published chapter.
  const closure = await get("/playground/closures");
  assert.match(await closure.text(), /name="robots" content="[^"]*noindex/);
  console.log("PASS unindexed closure practice");

  for (const path of ["/auth", "/dashboard", "/design-system"]) {
    const response = await get(path);
    assert.match(await response.text(), /name="robots" content="[^"]*noindex/, path);
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/, path);
  }

  const robots = await (await get("/robots.txt")).text();
  assert.equal(robots.includes("Disallow: /\n"), !production);
  assert.equal(robots.includes("Sitemap: " + canonical + "/sitemap.xml"), production);
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, production ? routes.length : 0);
  if (production) {
    for (const path of routes) {
      assert.ok(sitemap.includes("<loc>" + new URL(path, canonical).href + "</loc>"), path);
    }
  }
  assert.ok(
    !sitemap.includes(canonical + "/playground"),
    "Retired practice routes must not be indexed",
  );
  const health = await get("/api/health");
  assert.deepEqual(await health.json(), { status: "ok" });
  assert.match(health.headers.get("cache-control") ?? "", /no-store/);
  const image = await get("/opengraph-image");
  assert.match(image.headers.get("content-type") ?? "", /image\/png/);
  const png = Buffer.from(await image.arrayBuffer());
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  const icon = Buffer.from(await (await get("/favicon.ico")).arrayBuffer());
  assert.equal(icon.readUInt16LE(0), 0);
  assert.equal(icon.readUInt16LE(2), 1);
  assert.equal(icon.readUInt16LE(4), 3);
  for (const [index, dimension] of [16, 32, 48].entries()) {
    assert.equal(icon[6 + index * 16], dimension);
    assert.equal(icon[7 + index * 16], dimension);
  }
  console.log("PASS branded favicon and social preview dimensions");
  const auth = await get("/auth");
  assert.match(await auth.text(), /Accounts not configured/);
  const learning = await get("/api/learning");
  assert.deepEqual(await learning.json(), { kind: "guest" });
  assert.match(learning.headers.get("cache-control") ?? "", /no-store/);
  console.log("PASS deployment runtime", process.env.VERCEL_ENV);
} finally {
  server.kill();
}
