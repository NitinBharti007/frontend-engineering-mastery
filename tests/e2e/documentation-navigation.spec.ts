import { expect, test } from "@playwright/test";

const intro = "/learn/system-design-architecture/introduction-to-frontend-system-design";
const api = "/learn/system-design-architecture/api-design-and-client-server-integration";

test("handbook tree expands the current module and reflects chapter progress", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(api);
  const sidebar = page.getByRole("complementary", { name: "Learning navigation" });
  const tree = sidebar.getByRole("navigation", { name: "Handbook chapters" });
  const folder = tree.locator("details").filter({ hasText: "System design & architecture" });
  await expect(folder).toHaveJSProperty("open", true);
  const current = folder.locator('a[aria-current="page"]');
  await expect(current).toHaveAttribute("href", api);
  await page.getByRole("button", { name: "Mark chapter complete" }).click();
  await expect(current.locator('[aria-label="Completed"]')).toBeVisible();
  await page.reload();
  await expect(current.locator('[aria-label="Completed"]')).toBeVisible();
  await folder.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(folder).toHaveJSProperty("open", false);
  await page.keyboard.press("Space");
  await expect(folder).toHaveJSProperty("open", true);
  await folder.getByRole("link", { name: "Introduction to Frontend System Design" }).click();
  await expect(page).toHaveURL(intro);
  await expect(current).toHaveAttribute("href", intro);
});

test("mobile chapter navigation opens and closes without losing the current module", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(api);
  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  const tree = drawer.getByRole("navigation", { name: "Handbook chapters" });
  await expect(tree.locator('a[aria-current="page"]')).toHaveAttribute("href", api);
  await tree.getByRole("link", { name: "Introduction to Frontend System Design" }).click();
  await expect(page).toHaveURL(intro);
  await expect(drawer).not.toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(tree.locator('a[aria-current="page"]')).toHaveAttribute("href", intro);
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});

test("navigation appearance supports system and explicit themes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(intro);
  const appearance = page
    .getByRole("complementary", { name: "Learning navigation" })
    .getByRole("group", { name: "Navigation appearance" });
  const system = appearance.getByRole("button", { name: "Use system theme" });
  await system.click();
  await expect(system).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveClass(/dark/);
  const light = appearance.getByRole("button", { name: "Use light theme" });
  await light.click();
  await expect(light).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.reload();
  await expect(light).toHaveAttribute("aria-pressed", "true");
});
