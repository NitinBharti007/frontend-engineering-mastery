import assert from "node:assert/strict";

const input = process.env.DEPLOYMENT_URL;
assert.ok(input, "Set DEPLOYMENT_URL to the verified deployment origin.");
const origin = new URL(input);
assert.equal(origin.protocol, "https:");
assert.equal(origin.href, origin.origin + "/");
assert.ok(!origin.username && !origin.password);
const indexable = process.env.EXPECT_INDEXABLE === "1";
const accounts = process.env.EXPECT_ACCOUNTS === "1";
async function get(path) {
  const response = await fetch(new URL(path, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(response.status, 200, path);
  return response;
}

for (const path of [
  "/",
  "/roadmap",
  "/learn",
  "/learn/web-internet-fundamentals/urls-domains-and-dns",
  "/interviews",
]) {
  const response = await get(path);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  const html = await response.text();
  assert.ok(html.includes("Frontend Engineering Mastery"), path);
  if (!indexable) assert.match(html, /name="robots" content="noindex/);
  console.log("PASS", path);
}
const health = await get("/api/health");
assert.deepEqual(await health.json(), { status: "ok" });
assert.match(health.headers.get("cache-control") ?? "", /no-store/);
const learning = await get("/api/learning");
assert.deepEqual(await learning.json(), { kind: "guest" });
assert.match(learning.headers.get("cache-control") ?? "", /no-store/);
const robots = await (await get("/robots.txt")).text();
assert.equal(robots.includes("Disallow: /\n"), !indexable);
const sitemap = await (await get("/sitemap.xml")).text();
assert.equal(sitemap.includes("<loc>"), indexable);
assert.ok(!/\/account<|\/auth<|\/dashboard<|\/playground(?:\/[^<]*)?</.test(sitemap));
const auth = await get("/auth");
assert.equal((await auth.text()).includes("Accounts not configured"), !accounts);
const image = await get("/opengraph-image");
assert.match(image.headers.get("content-type") ?? "", /image\/png/);
console.log("PASS health, guest isolation, SEO, auth configuration and social image");
