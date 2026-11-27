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

test("request and reply animations follow the visible sender and receiver", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base + "urls-domains-and-dns");
  const dns = page.getByRole("region", { name: "DNS resolution simulation" });
  await dns.getByRole("checkbox").check();
  const stage = dns.locator(".web-flow-stage");
  const message = stage.locator(".web-flow-message");
  const endpoints = stage.locator(".web-flow-endpoint");
  await expect(stage).toHaveAttribute("data-direction", "down");
  await expect(endpoints.first()).toContainText("Sender");
  await expect(endpoints.first()).toContainText("Browser");
  await expect(message).toHaveCSS("--web-message-start", "-30px");
  await dns.getByRole("button", { name: "Next lookup step" }).click();
  await expect(stage).toHaveAttribute("data-direction", "up");
  await expect(endpoints.first()).toContainText("Receiver");
  await expect(endpoints.first()).toContainText("Browser");
  await expect(endpoints.last()).toContainText("Sender");
  await expect(endpoints.last()).toContainText("DNS resolver");
  await expect(message).toHaveCSS("--web-message-start", "30px");
  await expect(message).toHaveCSS("--web-message-end", "-30px");
  await expect(message).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(message).toHaveCSS("animation-name", "none");
});

test("browser rendering is local rather than a network message", async ({ page }) => {
  await page.goto(base + "understanding-the-internet-and-the-web");
  const lab = page.getByRole("region", { name: "Browser request journey" });
  await lab.getByRole("button", { name: /Render the document/ }).click();
  await expect(lab.locator(".web-flow-stage")).toHaveAttribute("data-direction", "local");
  await expect(lab.locator(".web-flow-message")).toHaveCount(0);
  await expect(lab.locator(".web-render-result")).toHaveText("Products");
  await expect(lab.getByRole("status")).toContainText("No message is sent");
});
