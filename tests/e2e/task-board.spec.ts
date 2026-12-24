import { expect, test } from "@playwright/test";

test("task board optimistic move, conflict rollback, and narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/collaborative-task-board");
  const lab = page.getByRole("region", { name: "Collaborative task board lab" });
  await lab.getByLabel("Move Design search").selectOption("doing");
  await expect(lab.getByRole("status")).toContainText("Optimistic preview");
  await lab.getByRole("button", { name: "Confirm server response" }).click();
  await expect(lab.getByRole("status")).toContainText("Server accepted");
  await expect(lab.getByText("Version 2")).toHaveCount(2);
  await lab.getByLabel("Simulate another editor changing the task first").check();
  await lab.getByLabel("Move Design search").selectOption("done");
  await lab.getByRole("button", { name: "Confirm server response" }).click();
  await expect(lab.getByRole("status")).toContainText("Version conflict");
  await expect(lab.getByLabel("Move Design search")).toHaveValue("doing");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
