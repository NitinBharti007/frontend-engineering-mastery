import { expect, test } from "@playwright/test";

test.describe("touchscreen appearance selector", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  for (const width of [320, 390]) {
    test("theme toggle works repeatedly at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
      await page.addInitScript(() => localStorage.setItem("fem-theme", "light"));
      await page.goto("/");
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
      const html = page.locator("html");
      const dark = page.getByRole("button", { name: "Switch to dark theme" });
      const light = page.getByRole("button", { name: "Switch to light theme" });
      for (let i = 0; i < 3; i++) {
        await expect(dark).toBeVisible();
        await dark.tap();
        await expect(html).toHaveClass(/dark/);
        await expect
          .poll(() => page.evaluate(() => localStorage.getItem("fem-theme")))
          .toBe("dark");
        await expect(light).toBeVisible();
        await light.tap();
        await expect(html).toHaveClass(/light/);
        await expect
          .poll(() => page.evaluate(() => localStorage.getItem("fem-theme")))
          .toBe("light");
      }
      await page.reload();
      await expect(html).toHaveClass(/light/);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    });

    test("drawer close icon is clean at " + width + "px", async ({ page }) => {
      const scheme = width === 320 ? "dark" : "light";
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.addInitScript(() => localStorage.setItem("fem-theme", "system"));
      await page.goto("/");
      await expect(page.locator("html")).toHaveClass(new RegExp(scheme));
      const open = page.getByRole("button", { name: "Open navigation" });
      const drawer = page.getByRole("dialog", { name: "Navigation" });
      const close = drawer.getByRole("button", { name: "Close navigation" });

      await open.tap();
      await expect(drawer).toBeVisible();
      await expect(drawer.locator("[data-drawer-start]")).toBeFocused();
      await expect(close).not.toBeFocused();
      await expect(close).toHaveCSS("border-top-width", "0px");
      await expect(close).toHaveCSS("outline-style", "none");
      await expect(close).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

      await page.keyboard.press("Tab");
      await expect(close).toBeFocused();
      await expect(close).toHaveCSS("outline-style", "solid");
      await close.tap();
      await expect(drawer).toBeHidden();

      await open.focus();
      await open.press("Enter");
      await expect(drawer).toBeVisible();
      await expect(close).toBeFocused();
      await expect(close).toHaveCSS("outline-style", "solid");
      await close.press("Escape");
      await expect(drawer).toBeHidden();
      await expect(open).toBeFocused();
    });
  }
});
