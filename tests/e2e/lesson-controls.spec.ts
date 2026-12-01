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

test.describe("touchscreen lesson dropdowns", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("supported touch browsers retain the styled native picker", async ({ page }) => {
    await page.goto(api);
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
    const workshop = page.getByRole("region", { name: "TaskSpace API workshop" });
    const operation = workshop.getByLabel("Operation", { exact: true });
    await expect(operation).toHaveCSS("appearance", "base-select");
    await operation.tap();
    await expect.poll(() => operation.evaluate((el) => el.matches(":open"))).toBe(true);
    await page.keyboard.press("Escape");
    await operation.selectOption("POST /tasks/t-1/move");
    await expect(workshop.getByLabel("JSON request body")).toBeVisible();
  });

  test("older touch browsers use a themed accessible picker", async ({ page }, info) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.addInitScript(() => {
      const supports = CSS.supports.bind(CSS);
      CSS.supports = (property: string, value?: string) => {
        if (property === "appearance" && value === "base-select") return false;
        return value === undefined ? supports(property) : supports(property, value);
      };
    });
    await page.goto(api);
    const workshop = page.getByRole("region", { name: "TaskSpace API workshop" });
    const trigger = workshop.getByRole("button", { name: "Operation", exact: true });
    await trigger.tap();
    const picker = page.getByRole("dialog", { name: "Operation", exact: true });
    await expect(picker).toBeVisible();
    await expect(picker.locator('button[aria-pressed="true"]')).toHaveCount(1);
    const bounds = await picker.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
    await picker.getByRole("button", { name: "POST /tasks/t-1/move", exact: true }).tap();
    await expect(picker).toBeHidden();
    await expect(trigger).toHaveAccessibleDescription("POST /tasks/t-1/move");
    await expect(workshop.getByLabel("JSON request body")).toBeVisible();
    await expect(trigger).toBeFocused();
    await page.locator(".fem-appearance > summary").click();
    await page
      .getByRole("group", { name: "Choose appearance" })
      .getByRole("button", { name: "Dark", exact: true })
      .click();
    await trigger.tap();
    await expect(picker.getByRole("button", { name: "POST /tasks/t-1/move" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations.map((item) => item.id)).toEqual([]);
    await info.attach("touch-picker-dark", {
      body: await page.screenshot({ animations: "disabled" }),
      contentType: "image/png",
    });
    await page.keyboard.press("Escape");
    await expect(picker).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
