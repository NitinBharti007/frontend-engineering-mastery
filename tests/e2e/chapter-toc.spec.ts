import { expect, test } from "@playwright/test";

const intro = "/learn/system-design-architecture/introduction-to-frontend-system-design";
const api = "/learn/system-design-architecture/api-design-and-client-server-integration";

test("desktop contents highlight follows nested headings and reading scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(intro);
  const toc = page.getByRole("complementary", { name: "On this page" });
  const nested = toc.getByRole("link", { name: "What you will learn", exact: true });
  await expect(nested).toHaveAttribute("data-depth", "3");
  await expect(nested.locator("[data-toc-branch]")).toHaveCount(1);
  await nested.click();
  await expect(nested).toHaveAttribute("aria-current", "location");
  const later = toc.getByRole("link", { name: /07\. Data model and ownership/ });
  const href = await later.getAttribute("href");
  expect(href).toBeTruthy();
  await page.evaluate((fragment) => {
    document.getElementById(decodeURIComponent(fragment!.slice(1)))?.scrollIntoView();
  }, href);
  await expect(later).toHaveAttribute("aria-current", "location");
  await expect(nested).not.toHaveAttribute("aria-current", "location");
  await expect(toc.locator('[aria-current="location"]')).toHaveCount(1);
});

for (const width of [360, 390, 1024]) {
  test(
    "mobile contents stay usable and follow the selected section at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(api);
      const mobile = page.locator(".mdx-mobile-toc");
      const trigger = mobile.locator("summary");
      await expect(trigger).toBeVisible();
      expect(
        await page.evaluate(() => {
          const header = document.querySelector(".fem-header")!;
          return Math.abs(
            parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) -
              header.getBoundingClientRect().height,
          );
        }),
      ).toBeLessThan(1);
      await trigger.click();
      await expect(mobile).toHaveJSProperty("open", true);
      const link = mobile.getByRole("link", { name: /11\. Data Transfer Objects/ });
      await link.click();
      await expect(mobile).toHaveJSProperty("open", false);
      await expect(mobile.locator(".mdx-toc-mobile-current")).toContainText(
        "Data Transfer Objects",
      );
      const heading = page.getByRole("heading", { name: /11\. Data Transfer Objects/ });
      await expect(heading).toBeInViewport();
      await expect(heading).toBeFocused();
      const readingPosition = await page.evaluate(() => scrollY);
      await trigger.click();
      await expect(link).toHaveAttribute("aria-current", "location");
      expect(Math.abs((await page.evaluate(() => scrollY)) - readingPosition)).toBeLessThan(3);
      const target = await link.getAttribute("href");
      await expect.poll(() => page.evaluate(() => location.hash)).toBe(target);
      await trigger.press("Escape");
      await expect(mobile).toHaveJSProperty("open", false);
      await expect(trigger).toBeFocused();
      const later = page.getByRole("heading", { name: /12\./ }).first();
      await later.evaluate((element) => element.scrollIntoView({ block: "start" }));
      await expect(mobile.locator(".mdx-toc-mobile-current")).toContainText("12.");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    },
  );
}

for (const width of [1920, 2560]) {
  test(
    "wide reader retains the contents and reading boundary at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(api);
      const toc = page.getByRole("complementary", { name: "On this page" });
      await expect(toc).toBeVisible();
      await expect(page.locator(".mdx-mobile-toc")).toBeHidden();
      const reader = page.locator(".core-lesson-content");
      const readerRect = await reader.boundingBox();
      const tocRect = await toc.boundingBox();
      expect(readerRect!.x + readerRect!.width).toBeLessThanOrEqual(tocRect!.x);
      expect(await toc.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    },
  );
}
