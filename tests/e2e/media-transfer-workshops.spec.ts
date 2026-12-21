import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/files-media-and-streaming";
for (const width of [320, 390, 768, 1440]) {
  test("media labs fit and respond at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(chapter);
    const lab = (name: string) => page.getByRole("region", { name, exact: true });
    const progress = lab("Upload lifecycle lab");
    await progress.getByRole("button", { name: "Start or resume" }).click();
    await progress.getByRole("button", { name: "Send 25 MB" }).click();
    await expect(progress.getByRole("status")).toContainText("25%");
    const validation = lab("File validation lab");
    await validation.getByRole("button", { name: "Executable" }).click();
    await expect(validation.getByRole("status")).toContainText("Unsupported");
    const chunks = lab("Resumable chunk lab");
    await chunks.getByRole("button", { name: "Send chunk 0" }).click();
    await chunks.getByRole("button", { name: "Send chunk 0" }).click();
    await expect(chunks.getByRole("status")).toContainText("already accepted");
    const adaptive = lab("Adaptive playback lab");
    await adaptive.getByRole("button", { name: "Slow: 0.8 Mbps" }).click();
    await expect(adaptive.getByRole("status")).toContainText("0.4 Mbps");
    await expect(page.locator("body")).toHaveJSProperty(
      "scrollWidth",
      await page.locator("body").evaluate((el) => el.clientWidth),
    );
  });
}
test("media labs have no axe violations on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
