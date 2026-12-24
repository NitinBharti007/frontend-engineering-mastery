import { expect, test } from "@playwright/test";

test("architecture tradeoff lab responds to constraints at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(
    "/learn/system-design-architecture/high-level-architecture-and-production-capstone",
  );
  const lab = page.getByRole("region", { name: "Architecture tradeoff lab" });
  await expect(lab.getByRole("status")).toContainText("Modular monolith");
  await lab.getByLabel("Product scale").selectOption("enterprise");
  await lab.getByLabel("Main priority").selectOption("reliability");
  await expect(lab.getByRole("status")).toContainText("Domain-owned frontend with staged delivery");
  await expect(lab.getByRole("status")).toContainText(
    "More infrastructure increases operational complexity",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
