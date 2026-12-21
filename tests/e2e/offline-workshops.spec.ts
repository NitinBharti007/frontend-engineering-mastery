import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/offline-first-and-progressive-web-applications";
for (const width of [320, 390, 768, 1440]) {
  test("offline workshops work at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(chapter);
    const lab = (name: string) => page.getByRole("region", { name, exact: true });
    const read = lab("Offline reading lab");
    await read.getByRole("button", { name: "Go offline" }).click();
    await expect(read.getByRole("status")).toContainText("possibly stale");
    await read.getByRole("button", { name: "Remove cached copy" }).click();
    await expect(read.getByRole("status")).toContainText("unavailable");
    const queue = lab("Offline mutation queue lab");
    await queue.getByRole("button", { name: "Queue Asha edit" }).click();
    await queue.getByRole("button", { name: "Ravi edits online" }).click();
    await queue.getByRole("button", { name: "Reconnect and sync" }).click();
    await expect(queue.getByRole("status")).toContainText("conflict");
    const storage = lab("Storage pressure lab");
    await expect(storage.getByRole("status")).toContainText("unsynced");
    const update = lab("Service worker update lab");
    await update.getByRole("button", { name: "Mark writes synced" }).click();
    await expect(update.getByRole("status")).toContainText("Safe");
    await expect(page.locator("body")).toHaveJSProperty(
      "scrollWidth",
      await page.locator("body").evaluate((el) => el.clientWidth),
    );
  });
}
test("offline workshops pass axe at mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
