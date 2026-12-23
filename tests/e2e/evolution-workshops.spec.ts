import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/shipping-and-evolving-systems";
for (const width of [320, 390, 768, 1440]) {
  test("evolution labs work at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(chapter);
    const lab = (name: string) => page.getByRole("region", { name, exact: true });
    const decision = lab("Architecture decision lab");
    await decision.getByRole("button", { name: "Operational simplicity" }).click();
    await expect(decision.getByRole("status")).toContainText("Modular monolith");
    const migration = lab("Compatibility migration lab");
    await migration.getByRole("button", { name: "Backfill: pending" }).click();
    await migration.getByRole("button", { name: "Old readers: active" }).click();
    await expect(migration.getByRole("status")).toContainText("safe in this simplified model");
    const release = lab("Release readiness lab");
    await release.getByRole("button", { name: "Migration: unsafe" }).click();
    await release.getByRole("button", { name: "Rollback: missing" }).click();
    await expect(release.getByRole("status")).toContainText("READY TO SHIP");
    const debt = lab("Technical debt and risk lab");
    await debt.getByRole("button", { name: "Add contract tests and owner" }).click();
    await expect(debt.getByRole("status")).toContainText("Risk reduced");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
test("evolution labs pass mobile axe audit", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  // Wait for the chapter heading before auditing; Next.js may still be streaming
  // the route when navigation first resolves in a busy CI browser shard.
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
