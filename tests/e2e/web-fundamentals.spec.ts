import { expect, test } from "@playwright/test";

const base = "/learn/web-internet-fundamentals/";

test("packet simulation exposes loss and recovery without motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base + "understanding-the-internet-and-the-web");
  const lab = page.getByRole("region", { name: "Packet journey simulation" });
  await lab.getByRole("checkbox", { name: "Simulate packet loss" }).check();
  const next = lab.getByRole("button", { name: "Next hop" });
  await next.click();
  await next.click();
  await expect(lab.getByRole("status")).toContainText("Packet lost");
  await next.click();
  await expect(lab.getByRole("status")).toContainText("Retransmitted");
  await next.click();
  await expect(lab.getByRole("status")).toContainText("Server acknowledges receipt");
  await expect(next).toBeDisabled();
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(lab.getByRole("status")).toContainText("browser sends data");
});

test("URL explorer and DNS cache work on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "urls-domains-and-dns");
  const explorer = page.getByRole("region", { name: "Interactive URL explorer" });
  await explorer.getByRole("button", { name: "Try relative URL" }).click();
  await expect(explorer.getByText("/orders", { exact: true })).toBeVisible();
  await explorer.getByRole("button", { name: /Fragment/ }).click();
  await expect(explorer.getByText(/not sent in the HTTP request target/)).toBeVisible();
  await explorer.getByRole("textbox").fill("https://[");
  await expect(explorer.getByRole("status")).toContainText("Enter a valid");
  await explorer.getByRole("button", { name: "Reset" }).click();
  const dns = page.getByRole("region", { name: "DNS resolution simulation" });
  await dns.getByRole("checkbox").check();
  await dns.getByRole("button", { name: "Next lookup step" }).click();
  await expect(dns.getByRole("status")).toContainText("192.0.2.10");
  await dns.getByRole("checkbox").uncheck();
  await expect(dns.getByRole("status")).toContainText("Browser asks resolver");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
