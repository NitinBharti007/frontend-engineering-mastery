import { expect, test } from "@playwright/test";

test("application framing restrictions preserve the isolated preview", async ({ request }) => {
  for (const route of ["/", "/auth", "/api/learning"]) {
    const response = await request.get(route);
    expect(response.ok()).toBe(true);
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain(
      "frame-src 'self' https://www.youtube-nocookie.com",
    );
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
  const runner = await request.get("/learning-preview/runner.html");
  expect(runner.ok()).toBe(true);
  expect(runner.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  expect(runner.headers()["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(await runner.text()).toContain("connect-src 'none'");
});
