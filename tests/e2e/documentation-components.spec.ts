import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 1440]) {
  test("documentation primitives remain accessible at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/design-system");
    const demo = page.getByRole("region", { name: "Documentation components" });
    const tabs = demo.getByRole("tablist", { name: "Request examples" });
    const js = tabs.getByRole("tab", { name: "JavaScript" });
    const ts = tabs.getByRole("tab", { name: "TypeScript" });
    await expect(js).toHaveAttribute("aria-selected", "true");
    await js.focus();
    await js.press("ArrowRight");
    await expect(ts).toBeFocused();
    await expect(ts).toHaveAttribute("aria-selected", "true");
    await expect(demo.getByRole("tabpanel")).toContainText("type Task");
    await ts.press("Home");
    await expect(js).toBeFocused();
    await expect(demo.getByRole("tabpanel")).toContainText("const response");

    const accordion = demo.locator("summary").filter({ hasText: "Why use a contract?" });
    await accordion.focus();
    await accordion.press("Enter");
    await expect(demo.getByText(/The client and service agree/)).toBeVisible();
    await accordion.press("Space");
    await expect(demo.getByText(/The client and service agree/)).toBeHidden();

    await demo.locator("summary").filter({ hasText: "services" }).click();
    await expect(demo.getByText("tasks.ts", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await page.locator(".fem-appearance > summary").click();
    await page
      .getByRole("group", { name: "Choose appearance" })
      .getByRole("button", { name: "Dark", exact: true })
      .click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    const results = await new AxeBuilder({ page })
      .include('[aria-label="Documentation components"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
    ).toEqual([]);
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
