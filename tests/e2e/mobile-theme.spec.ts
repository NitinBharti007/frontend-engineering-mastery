import { expect, test } from "@playwright/test";

test.describe("touchscreen appearance selector", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  for (const width of [320, 390]) {
    test("theme choices survive touch focus loss at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
      await page.goto("/");
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);

      const details = page.locator(".fem-appearance");
      const trigger = details.locator("summary");
      const panel = page.getByRole("group", { name: "Choose appearance" });
      const html = page.locator("html");

      for (const value of ["dark", "light", "system"]) {
        if (value === "system") await page.emulateMedia({ colorScheme: "dark" });
        await trigger.tap();
        const option = panel.getByRole("button", { name: new RegExp("^" + value + "$", "i") });
        await expect(option).toBeEnabled();
        await expect(option).toHaveCSS("min-height", "44px");
        const bounds = await panel.boundingBox();
        expect(bounds!.x).toBeGreaterThanOrEqual(0);
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);

        // Reproduce browsers that blur the trigger without focusing a tapped option.
        await trigger.focus();
        await expect(trigger).toBeFocused();
        await trigger.evaluate((element) => (element as HTMLElement).blur());
        await expect(trigger).not.toBeFocused();
        await expect(details).toHaveJSProperty("open", true);
        await option.tap();
        await expect(panel).toBeHidden();
        await expect(html).toHaveClass(new RegExp(value === "light" ? "light" : "dark"));
        await expect.poll(() => page.evaluate(() => localStorage.getItem("fem-theme"))).toBe(value);
      }

      await page.reload();
      await expect(html).toHaveClass(/dark/);
      await trigger.tap();
      await expect(panel.getByRole("button", { name: "System" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await page.getByRole("main").getByRole("heading", { level: 1 }).tap();
      await expect(panel).toBeHidden();

      await page.emulateMedia({ colorScheme: "light" });
      await expect(html).toHaveClass(/light/);
      await trigger.tap();
      await page.getByRole("link", { name: "My account" }).focus();
      await expect(panel).toBeHidden();
      await trigger.tap();
      await trigger.press("Escape");
      await expect(panel).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    });
  }
});
