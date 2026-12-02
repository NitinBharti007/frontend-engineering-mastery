import { expect, test } from "@playwright/test";

for (const width of [320, 1440]) {
  test("library filtering and chapter discovery at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/learn");
    const library = page.getByRole("region", { name: "Published chapters" });
    const filter = library.getByRole("searchbox", { name: "Filter published chapters" });
    await expect(library.getByRole("status")).toHaveText("13 of 13 chapters shown");
    await filter.fill("19.06");
    await expect(library.getByRole("status")).toHaveText("1 of 13 chapters shown");
    await expect(library.getByRole("link")).toHaveCount(1);
    await filter.fill("no matching chapter");
    await expect(library.getByText("No matching chapters.", { exact: false })).toBeVisible();
    await library.getByRole("button", { name: "Clear" }).click();
    await expect(library.getByRole("status")).toHaveText("13 of 13 chapters shown");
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
  await expect(recommendation.getByText("1 of 13 published chapters complete")).toBeVisible();
});

for (const width of [320, 768, 1024, 1440, 2560]) {
  test(
    "overview has a compact, unboxed editorial layout at " + width + "px",
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
      await page.goto("/");
      const overview = page.locator(".doc-overview");
      await expect(overview.locator(".core-panel, .fem-hero-art, [role=progressbar]")).toHaveCount(
        0,
      );
      const surfaces = overview.locator(".doc-introduction, .doc-next-lesson, .doc-topic-entry");
      expect(await surfaces.count()).toBeGreaterThan(2);
      for (const surface of await surfaces.all()) {
        await expect(surface).toHaveCSS("border-top-width", "0px");
        await expect(surface).toHaveCSS("border-left-width", "0px");
        await expect(surface).toHaveCSS("box-shadow", "none");
      }
      const sections = overview.locator(".doc-home-section");
      for (const section of await sections.all()) {
        const gap = await section.evaluate((el) => parseFloat(getComputedStyle(el).marginTop));
        expect(gap).toBeLessThanOrEqual(24);
      }
      const topics = overview.locator(".doc-topic-list");
      const entries = topics.locator(".doc-topic-entry");
      const first = await entries.nth(0).boundingBox();
      const second = await entries.nth(1).boundingBox();
      expect(first).not.toBeNull();
      expect(second).not.toBeNull();
      if (width >= 768) {
        expect(Math.abs(first!.y - second!.y)).toBeLessThanOrEqual(2);
        expect(second!.x).toBeGreaterThan(first!.x);
      } else {
        expect(second!.y).toBeGreaterThanOrEqual(first!.y + first!.height);
      }
      const session = overview.getByRole("region", { name: "Today's study session" });
      await expect(session.locator("details")).toHaveJSProperty("open", false);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      if (width === 320 || width === 1440) {
        await info.attach("overview-light-" + width, {
          body: await page.screenshot({ fullPage: true, animations: "disabled" }),
          contentType: "image/png",
        });
        await page.locator(".fem-appearance > summary").click();
        await page
          .getByRole("group", { name: "Choose appearance" })
          .getByRole("button", { name: "Dark", exact: true })
          .click();
        await expect(page.locator("html")).toHaveClass(/dark/);
        await info.attach("overview-dark-" + width, {
          body: await page.screenshot({ fullPage: true, animations: "disabled" }),
          contentType: "image/png",
        });
      }
      await session.locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(session.getByRole("checkbox")).toHaveCount(6);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    },
  );
}
