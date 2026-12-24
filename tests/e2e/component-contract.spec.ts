import { expect, test } from "@playwright/test";

test("component contract preserves disabled behavior on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(
    "/learn/system-design-architecture/reusable-component-systems-and-low-level-design",
  );
  const lab = page.getByRole("region", { name: "Component contract lab" });
  const button = lab.getByRole("button", { name: "Save changes" });

  await button.click();
  await expect(lab.getByRole("status")).toHaveText("Successful clicks: 1");

  await lab.getByLabel("State").selectOption("loading");
  await expect(lab.getByRole("button", { name: "Saving…" })).toBeDisabled();
  await expect(lab.getByRole("status")).toHaveText("Successful clicks: 1");

  await lab.getByLabel("State").selectOption("disabled");
  await expect(button).toBeDisabled();

  await lab.getByLabel("State").selectOption("idle");
  await lab.getByLabel("Variant").selectOption("secondary");
  await lab.getByLabel("Size").selectOption("small");
  await button.click();
  await expect(lab.getByRole("status")).toHaveText("Successful clicks: 2");

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
