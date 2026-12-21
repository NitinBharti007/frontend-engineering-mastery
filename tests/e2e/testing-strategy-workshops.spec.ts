import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/testing-and-quality-strategy";
for (const width of [320, 390, 768, 1440]) {
  test("quality labs work at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(chapter);
    const lab = (name: string) => page.getByRole("region", { name, exact: true });
    const portfolio = lab("Test portfolio lab");
    await portfolio.getByRole("button", { name: "checkout: excluded" }).click();
    await expect(portfolio.getByRole("status")).toContainText("2/3");
    const contract = lab("API contract lab");
    await contract.getByRole("button", { name: "Wrong payload" }).click();
    await expect(contract.getByRole("status")).toContainText("FAIL");
    const flaky = lab("Flaky test lab");
    await expect(flaky.getByRole("status")).toContainText("FAIL");
    await flaky.getByRole("button", { name: "Wait for card to appear" }).click();
    await expect(flaky.getByRole("status")).toContainText("PASS");
    const gate = lab("Release quality gate lab");
    await gate.getByRole("button", { name: "accessibility: pass" }).click();
    await expect(gate.getByRole("status")).toContainText("BLOCK");
    await expect(page.locator("body")).toHaveJSProperty(
      "scrollWidth",
      await page.locator("body").evaluate((el) => el.clientWidth),
    );
  });
}
test("testing labs pass mobile axe audit", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
