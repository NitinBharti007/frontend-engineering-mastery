import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 1440]) {
  test("compact authentication forms at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/auth");
    await expect(page).toHaveTitle("Sign in | Frontend Engineering Mastery");
    const main = page.getByRole("main");
    const options = main.getByRole("navigation", { name: "Authentication options" });
    await expect(main.getByRole("heading", { name: "Sign in", exact: true })).toBeVisible();
    await options.getByRole("button", { name: "Create an account" }).click();
    await expect(main.getByRole("heading", { name: "Create an account" })).toBeFocused();
    await expect(main.getByLabel("Confirm password")).toBeVisible();
    await expect(main.getByLabel("Password", { exact: true })).toHaveAttribute("minlength", "12");
    await options.getByRole("button", { name: "Forgot password?" }).click();
    await expect(main.getByLabel("Password", { exact: true })).toHaveCount(0);
    await expect(main.getByRole("button", { name: "Send reset link" })).toBeVisible();
    await options.getByRole("button", { name: "Resend confirmation" }).click();
    await expect(main.getByRole("button", { name: "Resend confirmation link" })).toBeVisible();
    await options.getByRole("button", { name: "Sign in" }).click();
    await main.getByLabel("Email address").fill("unknown@example.test");
    await main.getByLabel("Password", { exact: true }).fill("incorrect-password");
    await main.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(main.getByRole("alert")).toContainText("Unable to sign in");
    await page.locator(".fem-appearance > summary").click();
    await page
      .getByRole("group", { name: "Choose appearance" })
      .getByRole("button", { name: "Dark", exact: true })
      .click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    // Metadata may settle after the authentication server action and UI update.
    await expect(page).toHaveTitle("Sign in | Frontend Engineering Mastery");
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(result.violations.map((item) => item.id)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await page.goto("/auth/reset-password");
    await expect(page).toHaveURL(/\/auth\/link-error$/);
    await expect(main.getByRole("link", { name: "Return to sign in" })).toBeVisible();
  });
}
