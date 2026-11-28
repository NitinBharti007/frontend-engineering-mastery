import { expect, test } from "@playwright/test";

const chapter = "/learn/web-internet-fundamentals/http-https-and-connection-lifecycle";

test("HTTP response inspector handles existing and missing products", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "HTTP exchange inspector" });
  const send = lab.getByRole("button", { name: "Send request" });
  await expect(lab.getByRole("status")).toHaveCount(0);
  await send.click();
  await expect(lab.getByRole("status")).toContainText("200 OK");
  await expect(lab.getByRole("status")).toContainText('{"id":42}');
  await lab.getByRole("checkbox", { name: "Request a missing product" }).check();
  await expect(lab.getByRole("status")).toHaveCount(0);
  await expect(lab.getByText(/GET \/products\/999/)).toBeVisible();
  await send.click();
  await expect(lab.getByRole("status")).toContainText("404 Not Found");
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(lab.getByRole("status")).toHaveCount(0);
});

test("TCP handshake advances in both directions and demonstrates failure", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "TCP handshake simulation" });
  const next = lab.getByRole("button", { name: "Next message" });
  const stage = lab.locator(".web-flow-stage");
  await expect(stage).toHaveAttribute("data-direction", "down");
  await next.click();
  await expect(stage).toHaveAttribute("data-direction", "up");
  await expect(lab.getByRole("status")).toContainText("ACK 101");
  await next.click();
  await expect(lab.getByRole("status")).toContainText("ACK 501");
  await expect(next).toBeDisabled();
  await lab.getByRole("checkbox", { name: "Interrupt the connection" }).check();
  await next.click();
  await expect(stage).toHaveAttribute("data-error", "true");
  await expect(lab.getByRole("status")).toContainText("times out");
  await expect(next).toBeDisabled();
});

test("TLS mismatch stops the handshake before the application request", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "TLS handshake simulation" });
  const jump = (name: RegExp) => lab.getByRole("button", { name });
  await jump(/Send protected request/).click();
  await expect(lab.getByRole("status")).toContainText("Encrypted GET /products/42");
  await lab.getByRole("checkbox", { name: "Use a mismatched certificate" }).check();
  await jump(/Certificate rejected/).click();
  await expect(lab.getByRole("status")).toContainText("No product request is sent");
  await expect(jump(/Send protected request/)).toHaveCount(0);
  await expect(lab.getByRole("button", { name: "Next message" })).toBeDisabled();
});

test("stream loss comparison shows blocked and independent delivery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "HTTP version comparison" });
  const style = lab.locator(".http-resource").filter({ hasText: "stylesheet" });
  const next = lab.getByRole("button", { name: "Next tick" });
  await lab.getByRole("checkbox", { name: "Simulate loss affecting image A" }).check();
  await next.click();
  await next.click();
  await expect(style).toContainText("Loss recovery");
  await expect(style).toContainText("1 of 2 pieces delivered");
  await lab.getByRole("button", { name: "HTTP/3", exact: true }).click();
  await next.click();
  await next.click();
  await expect(style).toContainText("Complete");
  await expect(style).toContainText("2 of 2 pieces delivered");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});

test("chapter 01.03 is reachable from the previous chapter", async ({ page }) => {
  await page.goto("/learn/web-internet-fundamentals/urls-domains-and-dns");
  const nav = page.getByRole("navigation", { name: "Chapter navigation" });
  await nav.getByRole("link", { name: /HTTP, HTTPS and the Connection Lifecycle/ }).click();
  await expect(page).toHaveURL(chapter);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "HTTP, HTTPS and the Connection Lifecycle",
  );
});
