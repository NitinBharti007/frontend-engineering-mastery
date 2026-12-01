import { expect, test } from "@playwright/test";

const api = "/learn/system-design-architecture/api-design-and-client-server-integration";
const dns = "/learn/web-internet-fundamentals/urls-domains-and-dns";

for (const width of [320, 390, 768, 1440]) {
  test(
    "chapter tables and answer rows stay readable at " + width + "px",
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
      await page.goto(api);
      const tables = page.locator(".fem-mdx .mdx-table-scroll");
      expect(await tables.count()).toBeGreaterThan(0);
      const region = tables.filter({ has: page.getByRole("columnheader", { name: "Method" }) });
      await expect(region).toHaveCount(1);
      await expect(region).toHaveAttribute("tabindex", "0");
      const table = region.getByRole("table");
      await expect(table.getByRole("cell", { name: "OPTIONS", exact: true })).toBeVisible();
      await expect(table.getByRole("columnheader", { name: "Meaning" })).toHaveCSS(
        "overflow-wrap",
        "normal",
      );
      await expect(table.getByRole("columnheader", { name: "Meaning" })).toHaveCSS(
        "word-break",
        "normal",
      );
      if (width <= 390) {
        expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
        expect(
          await table.evaluate((el) => el.getBoundingClientRect().width),
        ).toBeGreaterThanOrEqual(576);
        await region.focus();
        await region.press("ArrowRight");
        await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
        await region.evaluate((el) => {
          el.scrollLeft = el.scrollWidth;
        });
        expect(await region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      const quiz = page.locator(".core-quiz").first();
      const answer = quiz.locator("label").first();
      const radio = answer.getByRole("radio");
      await expect(answer).toBeVisible();
      await expect(radio).toHaveCSS("width", "16px");
      await expect(radio).toHaveCSS("height", "16px");
      await expect(answer.locator("span")).toHaveCSS("word-break", "normal");
      expect((await answer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await answer.click();
      await expect(radio).toBeChecked();
      expect(await answer.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      if (width === 390) {
        await page.locator(".fem-appearance > summary").click();
        await page
          .getByRole("group", { name: "Choose appearance" })
          .getByRole("button", { name: "Dark", exact: true })
          .click();
        await expect(page.locator("html")).toHaveClass(/dark/);
        await region.evaluate((el) => {
          el.scrollLeft = 0;
        });
        await info.attach("mobile-table-dark", {
          body: await region.screenshot({ animations: "disabled" }),
          contentType: "image/png",
        });
        await info.attach("mobile-radio-dark", {
          body: await quiz.screenshot({ animations: "disabled" }),
          contentType: "image/png",
        });
      }
      await page.goto(dns);
      const dnsTables = page.locator(".fem-mdx .mdx-table-scroll");
      expect(await dnsTables.count()).toBeGreaterThan(0);
      if (width <= 390) {
        for (const item of await dnsTables.all()) {
          expect(await item.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
        }
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    },
  );
}
