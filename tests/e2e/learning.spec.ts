import { expect, test } from "@playwright/test";

const chapter = "/learn/web-internet-fundamentals/understanding-the-internet-and-the-web";
test("guest learning survives navigation and reload", async ({ page }) => {
  await page.goto(chapter);
  await expect(page.getByText("Guest · this device").first()).toBeVisible();
  await page.getByRole("button", { name: "Mark chapter complete" }).click();
  await expect(page.getByRole("button", { name: "Chapter completed" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Chapter completed" })).toBeVisible();
  await page.goto("/roadmap");
  await expect(page.getByText("Guest · this device").first()).toBeVisible();
  await page.locator("#module-01").getByRole("button").click();
  await expect(page.locator("#module-01").getByRole("button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "1 of 20 complete" })).toBeVisible();
});
test("keyboard search, mobile navigation and theme switch", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /^Search handbook/ })).toBeVisible();
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog", { name: "Search handbook" });
  await expect(search).toBeVisible();
  const input = search.getByRole("textbox");
  await expect(input).toBeFocused();
  await input.fill("Understanding the Internet and the Web");
  await input.press("Enter");
  await expect(page).toHaveURL(chapter);
  await page.locator(".fem-appearance > summary").click();
  await page
    .getByRole("group", { name: "Choose appearance" })
    .getByRole("button", { name: "Dark", exact: true })
    .click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Search handbook", exact: true })).toBeVisible();
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("heading", { name: "Navigation", exact: true })).toHaveCount(0);
  const workspace = drawer.getByRole("navigation", { name: "Workspace" });
  const close = workspace.getByRole("button", { name: "Close navigation" });
  await expect(workspace.locator(".fem-side-group-heading")).toContainText("Workspace");
  await expect(drawer.locator(".fem-drawer-heading")).toHaveCount(0);
  await expect(close).toHaveCSS("width", "36px");
  await expect(close.locator("svg")).toHaveCSS("width", "15px");
  await close.click();
  await expect(drawer).not.toBeVisible();
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
});
test("coding challenge executes in the browser sandbox", async ({ page }) => {
  await page.goto("/playground");
  await expect(page.getByText("Guest · this device").first()).toBeVisible();
  const editor = page.getByRole("region", { name: "Challenge editor" });
  await editor
    .getByRole("textbox")
    .fill("function removeDuplicates(arr) { return [...new Set(arr)]; }");
  await editor.getByRole("button", { name: "Run tests" }).click();
  await expect(editor.getByRole("status").filter({ hasText: /^5\/5 passed$/ })).toBeVisible();
  await expect(editor.getByText("PASS", { exact: true })).toHaveCount(5);
  await expect(page.getByText("Previously passed")).toBeVisible();
});

test("overview hero and study checklist", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".fem-hero");
  await expect(hero.getByRole("heading", { level: 1 })).toBeVisible();
  const stripe = await hero.evaluate((element) => getComputedStyle(element, "::before").content);
  expect(stripe).toBe("none");
  await expect(hero).toHaveCSS("min-height", /^(auto|0px)$/);
  await expect(hero.getByRole("link", { name: "Start learning" })).toBeVisible();
  await expect(hero.getByRole("link", { name: "Explore roadmap" })).toBeVisible();
  const session = page.getByRole("region", { name: "Today's study session" });
  const sessionTrigger = session.locator("summary");
  await expect(session.getByRole("checkbox").first()).toBeHidden();
  await sessionTrigger.focus();
  await sessionTrigger.press("Enter");
  const task = session.getByRole("checkbox").first();
  const mark = session.locator(".core-task-check").first();
  await expect(task).not.toBeChecked();
  await task.focus();
  await page.keyboard.press("Space");
  await expect(task).toBeChecked();
  await expect(mark.locator("svg")).toBeVisible();
  await expect(session.getByRole("status")).toHaveText("1 of 6 tasks complete");
  await page.reload();
  await expect(session.getByRole("status")).toHaveText("1 of 6 tasks complete");
  await sessionTrigger.click();
  await expect(task).toBeChecked();
  await page.locator(".fem-appearance > summary").click();
  await page
    .getByRole("group", { name: "Choose appearance" })
    .getByRole("button", { name: "Dark", exact: true })
    .click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(mark.locator("svg")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(hero).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await task.uncheck();
  await expect(session.getByRole("status")).toHaveText("0 of 6 tasks complete");
});

test("roadmap uses relative days and preserves the standard track", async ({ page }) => {
  await page.goto("/roadmap");
  const tracks = page.getByRole("group", { name: "Study track" });
  await tracks.getByRole("button", { name: /Intensive/ }).click();
  await expect(tracks.getByText("30 days · Start anytime")).toBeVisible();
  await expect(page.locator("#phase-1 .core-date")).toHaveText("Days 1–4");
  await expect(page.locator("#phase-7 .core-date")).toHaveText("Days 28–30");
  await tracks.getByRole("button", { name: /Standard/ }).click();
  await expect(page.locator("#phase-1 .core-date")).toHaveText("3 weeks");
  await expect(page.locator("#phase-7 .core-date")).toHaveText("4 weeks");
});
