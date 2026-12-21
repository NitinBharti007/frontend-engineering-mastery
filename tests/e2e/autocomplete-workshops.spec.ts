import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/autocomplete-and-search";
for (const width of [320, 390, 768, 1440]) {
  test("autocomplete labs work at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(chapter);
    const lab = (name: string) => page.getByRole("region", { name, exact: true });
    const keyboard = lab("Autocomplete keyboard lab");
    const input = keyboard.getByRole("combobox", { name: "Search TaskSpace tasks" });
    await input.fill("design");
    await expect(keyboard.getByRole("option")).toHaveCount(2);
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(keyboard.getByRole("status")).toContainText("Selected:");
    const debounce = lab("Debounce request lab");
    await debounce.getByRole("button", { name: "Fast typing" }).click();
    await expect(debounce.getByRole("status")).toContainText("Saved: 8");
    const race = lab("Search race lab");
    await race.getByRole("button", { name: "Old response arrives" }).click();
    await expect(race.getByRole("status")).toContainText("IGNORE stale results");
    const states = lab("Search states lab");
    await states.getByRole("button", { name: "error", exact: true }).click();
    await expect(states.getByRole("status")).toContainText("Search failed");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
test("autocomplete labs pass mobile axe audit", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
