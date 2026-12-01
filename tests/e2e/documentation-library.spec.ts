import { expect, test } from "@playwright/test";

for (const width of [320, 1440]) {
  test("library filtering and chapter discovery at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/learn");
    const library = page.getByRole("region", { name: "Published chapters" });
    const filter = library.getByRole("searchbox", { name: "Filter published chapters" });
    await expect(library.getByRole("status")).toHaveText("9 of 9 chapters shown");
    await filter.fill("19.06");
    await expect(library.getByRole("status")).toHaveText("1 of 9 chapters shown");
    await expect(library.getByRole("link")).toHaveCount(1);
    await filter.fill("no matching chapter");
    await expect(library.getByText("No matching chapters.", { exact: false })).toBeVisible();
    await library.getByRole("button", { name: "Clear" }).click();
    await expect(library.getByRole("status")).toHaveText("9 of 9 chapters shown");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await filter.fill("19.06");
    await library.getByRole("link", { name: /API Design/ }).click();
    await expect(page).toHaveURL(/api-design-and-client-server-integration$/);
  });
}

test("overview recommends the next incomplete published chapter", async ({ page }) => {
  await page.goto("/");
  const recommendation = page.getByRole("region", { name: "Your next lesson" });
  await expect(recommendation.getByRole("link", { name: /Understanding the Internet/ })).toBeVisible();
  await recommendation.getByRole("link", { name: /Understanding the Internet/ }).click();
  await page.getByRole("button", { name: "Mark chapter complete" }).click();
  await page.goto("/");
  await expect(recommendation.getByRole("link", { name: /URLs, Domains and DNS/ })).toBeVisible();
  await expect(recommendation.getByText("1 of 9 published chapters complete")).toBeVisible();
});
