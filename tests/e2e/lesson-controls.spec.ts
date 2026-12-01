import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const capacity =
  "/learn/system-design-architecture/requirements-constraints-and-capacity-estimation";
const api = "/learn/system-design-architecture/api-design-and-client-server-integration";

for (const width of [320, 768]) {
  test("chapter contents and lesson controls fit at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(api);
    const toc = page.locator(".mdx-mobile-toc");
    const summary = toc.locator("summary");
    await expect(toc).toBeVisible();
    await summary.focus();
    await expect(summary).toBeFocused();
    await summary.press("Enter");
    await expect(toc).toHaveJSProperty("open", true);
    const links = page.getByRole("navigation", { name: "Chapter sections" });
    await expect(links).toBeVisible();
    expect(await links.getByRole("link").count()).toBeGreaterThan(20);
    expect(await links.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    expect(await links.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await summary.press("Space");
    await expect(toc).toHaveJSProperty("open", false);

    const workshop = page.getByRole("region", { name: "TaskSpace API workshop" });
    const operation = workshop.getByLabel("Operation", { exact: true });
    await expect(operation).toHaveClass("lesson-select-control");
    await expect(operation).toHaveAccessibleName("Operation");
    await expect(workshop.getByLabel("Simulated identity", { exact: true })).toHaveAccessibleName(
      "Simulated identity",
    );
    await operation.focus();
    await expect(operation).toBeFocused();
    await operation.selectOption("POST /tasks/t-1/move");
    await expect(workshop.getByLabel("JSON request body")).toBeVisible();
    await expect(operation).toHaveValue("POST /tasks/t-1/move");
    const size = await operation.boundingBox();
    expect(size?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}

test("shared select and disclosure work in dark mode without hiding keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(capacity);
  await page.locator(".fem-appearance > summary").click();
  await page
    .getByRole("group", { name: "Choose appearance" })
    .getByRole("button", { name: "Dark", exact: true })
    .click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  const lab = page.getByRole("region", { name: "Capacity estimate lab" });
  const assumptions = lab.locator("summary").filter({ hasText: "Change the assumptions" });
  await assumptions.focus();
  await assumptions.press("Enter");
  const select = lab.getByLabel("Shared-cache hits (%)", { exact: true });
  await expect(select).toHaveAccessibleName("Shared-cache hits (%)");
  await expect(select).toHaveClass("lesson-select-control");
  await select.selectOption("100");
  await expect(lab.getByRole("status")).toContainText("0.00 origin requests/second");
  await select.focus();
  await expect(select).toBeFocused();
  await expect(select).toHaveCSS("outline-style", "solid");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
  ).toEqual([]);
});

test("desktop uses the sidebar contents instead of the mobile disclosure", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(api);
  await expect(page.locator(".mdx-mobile-toc")).toBeHidden();
  await expect(page.getByRole("complementary", { name: "On this page" })).toBeVisible();
});
