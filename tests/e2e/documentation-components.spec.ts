import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 1440]) {
  test("maintainer reference has no prototype widgets at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/design-system");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: "Theme tokens" })).toBeVisible();
    await expect(main.getByRole("textbox")).toHaveCount(0);
    await expect(main.getByRole("progressbar")).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Browse published lessons" })).toBeVisible();
    await page.locator(".fem-appearance > summary").click();
    await page
      .getByRole("group", { name: "Choose appearance" })
      .getByRole("button", { name: "Dark", exact: true })
      .click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations.map((item) => item.id)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}

test("compiled handbook snippets preserve code and copy it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/learn/system-design-architecture/api-design-and-client-server-integration");
  const snippet = page.locator(".fem-mdx .learning-snippet").first();
  const pre = snippet.locator("pre");
  await expect(pre).toContainText("GET /tasks/t-1 HTTP/1.1");
  const source = await pre.locator("code").textContent();
  await snippet.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(snippet.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  await page.locator(".fem-appearance > summary").click();
  await page
    .getByRole("group", { name: "Choose appearance" })
    .getByRole("button", { name: "Dark", exact: true })
    .click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(pre).toContainText("GET /tasks/t-1 HTTP/1.1");
});
