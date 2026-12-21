import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/observability-and-production-diagnostics";
for (const width of [320, 390, 768, 1440]) {
  test("observability labs work at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(chapter);
    const lab = (name: string) => page.getByRole("region", { name, exact: true });
    const slo = lab("SLO and error budget lab");
    await slo.getByRole("button", { name: "1 failures" }).click();
    await expect(slo.getByRole("status")).toContainText("Target met");
    const latency = lab("Latency percentile lab");
    await latency.getByRole("button", { name: "Inject slow request" }).click();
    await expect(latency.getByRole("status")).toContainText("2800 ms");
    const trace = lab("Trace investigation lab");
    await trace.getByRole("button", { name: "Healthy request" }).click();
    await expect(trace.getByRole("status")).toContainText("errors: 0");
    const alert = lab("Alerting and privacy lab");
    await alert.getByRole("button", { name: "10 errors" }).click();
    await expect(alert.getByRole("status")).toContainText("alert");
    await expect(page.locator("body")).toHaveJSProperty(
      "scrollWidth",
      await page.locator("body").evaluate((el) => el.clientWidth),
    );
  });
}
test("observability labs pass mobile axe audit", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
