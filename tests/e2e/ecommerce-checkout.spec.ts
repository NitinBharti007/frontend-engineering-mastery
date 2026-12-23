import { expect, test } from "@playwright/test";

test("checkout workshop prevents premature payment success at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/ecommerce-and-checkout");
  const lab = page.getByRole("region", { name: "E-commerce checkout workshop" });
  await expect(lab).toBeVisible();
  await lab.getByRole("button", { name: "Increase quantity" }).click();
  await lab.getByRole("button", { name: "Validate checkout" }).click();
  await expect(lab.getByRole("alert")).toContainText("Stock conflict");
  await lab.getByRole("button", { name: "Decrease quantity" }).click();
  await lab.getByRole("button", { name: "Validate checkout" }).click();
  await lab.getByRole("button", { name: "Create payment attempt" }).click();
  await expect(lab.getByText("Payment pending. No success is claimed.")).toBeVisible();
  await lab.getByRole("button", { name: "Simulate payment timeout" }).click();
  await expect(lab.getByText("Payment outcome unknown.", { exact: false })).toBeVisible();
  await expect(lab.getByText("Payment successful", { exact: false })).toHaveCount(0);
  await lab.getByRole("button", { name: "Backend confirms payment" }).click();
  await expect(lab.getByText("Payment successful", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
