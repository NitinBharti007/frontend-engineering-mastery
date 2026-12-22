import { expect, test } from "@playwright/test";

const intro = "/learn/system-design-architecture/introduction-to-frontend-system-design";
const api = "/learn/system-design-architecture/api-design-and-client-server-integration";

test("handbook tree expands the current module and reflects chapter progress", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(api);
  const sidebar = page.getByRole("complementary", { name: "Learning navigation" });
  const tree = sidebar.getByRole("navigation", { name: "Handbook chapters" });
  const folder = tree
    .locator(".fem-tree-folder")
    .filter({
      has: tree.locator("summary").filter({ hasText: "System design & architecture" }),
    })
    .first();
  const networking = folder.locator(".fem-tree-topic").filter({
    has: page.locator("summary").filter({ hasText: "API and Networking Engineering" }),
  });
  await expect(folder).toHaveJSProperty("open", true);
  await expect(networking).toHaveJSProperty("open", true);
  const current = folder.locator('a[aria-current="page"]');
  await expect(current).toHaveAttribute("href", api);
  await page.getByRole("button", { name: "Mark chapter complete" }).click();
  await expect(current.locator('[aria-label="Completed"]')).toBeVisible();
  await page.reload();
  await expect(current.locator('[aria-label="Completed"]')).toBeVisible();
  await folder.locator(":scope > summary").focus();
  await page.keyboard.press("Enter");
  await expect(folder).toHaveJSProperty("open", false);
  await page.keyboard.press("Space");
  await expect(folder).toHaveJSProperty("open", true);
  const foundations = folder.locator(".fem-tree-topic").filter({
    has: page.locator("summary").filter({ hasText: "Requirements and Capacity Estimation" }),
  });
  await foundations.locator(":scope > summary").click();
  await foundations.getByRole("link", { name: "Introduction to Frontend System Design" }).click();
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
  const foundations = tree.locator(".fem-tree-topic").filter({
    has: page.locator("summary").filter({ hasText: "Requirements and Capacity Estimation" }),
  });
  await foundations.locator(":scope > summary").click();
  await foundations.getByRole("link", { name: "Introduction to Frontend System Design" }).click();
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

test("one global appearance control supports system and explicit themes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(intro);
  const trigger = page.locator(".fem-appearance > summary");
  const appearance = page.getByRole("group", { name: "Choose appearance" });
  await expect(trigger).toHaveCount(1);
  await expect(page.getByRole("link", { name: "My account", exact: true })).toHaveCount(1);
  await trigger.click();
  await appearance.getByRole("button", { name: "System", exact: true }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(appearance.getByRole("button", { name: "System", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await appearance.getByRole("button", { name: "Light", exact: true }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.reload();
  await trigger.click();
  await expect(appearance.getByRole("button", { name: "Light", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await trigger.press("Escape");
  await expect(appearance).toBeHidden();
  await page.setViewportSize({ width: 320, height: 720 });
  await expect(page.getByRole("link", { name: "My account", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  await expect(drawer.getByRole("link", { name: "My account", exact: true })).toHaveCount(0);
  await expect(drawer.locator(".fem-appearance")).toHaveCount(0);
  await expect(drawer.getByRole("link", { name: "Learning roadmap" })).toHaveCount(1);
  await page.keyboard.press("Escape");
  await trigger.click();
  await expect(appearance).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});

test("mobile search is a bare icon while desktop retains the search field", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const search = page.getByRole("button", { name: "Search handbook", exact: true });
  await expect(search).toHaveCSS("border-top-width", "1px");
  await expect(search.locator("kbd")).toBeVisible();
  for (const width of [850, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(search).toBeVisible();
    await expect(search).toHaveCSS("border-top-width", "0px");
    await expect(search).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(search).toHaveCSS("box-shadow", "none");
    await expect(search.locator("kbd")).toBeHidden();
    await expect(search.locator("svg")).toHaveCSS("width", "19px");
    await search.hover();
    await expect(search).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
  await page.locator(".fem-appearance > summary").click();
  await page
    .getByRole("group", { name: "Choose appearance" })
    .getByRole("button", { name: "Dark", exact: true })
    .click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(search).toHaveCSS("border-top-width", "0px");
  await expect(search).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await search.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Search handbook" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("textbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(search).toHaveCSS("border-top-width", "1px");
  await expect(search.locator("kbd")).toBeVisible();
});
