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
  await expect(
    recommendation.getByRole("link", { name: /Understanding the Internet/ }),
  ).toBeVisible();
  await recommendation.getByRole("link", { name: /Understanding the Internet/ }).click();
  await page.getByRole("button", { name: "Mark chapter complete" }).click();
  await page.goto("/");
  await expect(recommendation.getByRole("link", { name: /URLs, Domains and DNS/ })).toBeVisible();
  await expect(recommendation.getByText("1 of 9 published chapters complete")).toBeVisible();
});

for (const width of [320, 768, 1440]) {
  test("overview has an unboxed editorial layout at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const overview = page.locator(".doc-overview");
    await expect(overview.locator(".core-panel, .fem-hero-art, [role=progressbar]")).toHaveCount(0);
    const surfaces = overview.locator(".doc-introduction, .doc-next-lesson, .doc-topic-entry");
    expect(await surfaces.count()).toBeGreaterThan(2);
    for (const surface of await surfaces.all()) {
      await expect(surface).toHaveCSS("border-top-width", "0px");
      await expect(surface).toHaveCSS("border-left-width", "0px");
      await expect(surface).toHaveCSS("box-shadow", "none");
    }
    const session = overview.getByRole("region", { name: "Today's study session" });
    await expect(session.locator("details")).toHaveJSProperty("open", false);
    await session.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(session.getByRole("checkbox")).toHaveCount(6);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
