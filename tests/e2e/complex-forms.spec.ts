import { expect, test } from "@playwright/test";

test("multi-step workflow validates, saves, rejects and recovers at mobile width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/complex-forms-and-workflow-systems");
  const lab = page.getByRole("region", { name: "Multi-step workflow lab" });
  await expect(lab.getByRole("heading", { name: /Interactive lab/ })).toBeVisible();
  await lab.getByRole("button", { name: "Continue" }).click();
  await expect(lab.getByRole("alert")).toContainText("Name is required");
  await lab.getByLabel("Full name").fill("Maya");
  await lab.getByLabel("Email").fill("maya@example.com");
  await lab.getByRole("button", { name: "Continue" }).click();
  await lab.getByLabel("Plan").selectOption("team");
  await lab.getByLabel("Team seats (2–20)").fill("1");
  await lab.getByRole("button", { name: "Continue" }).click();
  await expect(lab.getByRole("alert")).toContainText("Team seats");
  await lab.getByLabel("Team seats (2–20)").fill("3");
  await lab.getByRole("button", { name: "Save draft" }).click();
  await expect(lab.getByText("Unsaved changes:")).toContainText("No");
  await lab.getByRole("button", { name: "Continue" }).click();
  await lab.getByLabel("Simulate server rejection").check();
  await lab.getByRole("button", { name: "Submit request" }).click();
  await expect(lab.getByRole("alert")).toContainText("Server rejected");
  await lab.getByLabel("Simulate server rejection").uncheck();
  await lab.getByRole("button", { name: "Submit request" }).click();
  await expect(lab.getByRole("status")).toContainText("Completed");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
