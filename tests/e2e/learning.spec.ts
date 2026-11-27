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
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Search handbook", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.getByRole("dialog", { name: "Navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Navigation" })).not.toBeVisible();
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
