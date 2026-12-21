import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/feature-flags-rollouts-and-experimentation";
for (const width of [320, 390, 768, 1440]) {
  test("rollout labs work at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(chapter);
    const lab = (name: string) => page.getByRole("region", { name, exact: true });
    const percentage = lab("Percentage rollout lab");
    await percentage.getByRole("button", { name: "100%" }).click();
    await expect(percentage.getByRole("status")).toContainText("100 of 100");
    const experiment = lab("A/B experiment lab");
    await experiment.getByRole("button", { name: "Treatment: 30 saves" }).click();
    await expect(experiment.getByRole("status")).toContainText("10 percentage points");
    const guardrailLab = lab("Rollout guardrail lab");
    await guardrailLab.getByRole("button", { name: "Error spike" }).click();
    await expect(guardrailLab.getByRole("status")).toContainText("PAUSE");
    const kill = lab("Kill switch lab");
    await kill.getByRole("button", { name: "Kill switch: OFF" }).click();
    await expect(kill.getByRole("status")).toContainText("old experience");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
test("rollout labs pass mobile axe audit", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
