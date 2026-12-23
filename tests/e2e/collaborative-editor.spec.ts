import { expect, test } from "@playwright/test";

test("collaborative editor converges after offline concurrent changes at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/collaborative-editor-and-capstone-review");
  const lab = page.getByRole("region", { name: "Collaborative editor workshop" });
  await expect(lab).toBeVisible();
  await lab.getByRole("button", { name: "Go offline" }).click();
  await lab.getByRole("button", { name: "Maya inserts R" }).click();
  await lab.getByRole("button", { name: "Ravi inserts S" }).click();
  await expect(lab.getByLabel("Maya text CRAT")).toBeVisible();
  await expect(lab.getByLabel("Ravi text CSAT")).toBeVisible();
  await expect(lab.getByRole("button", { name: "Deliver pending edits" })).toBeDisabled();
  await lab.getByRole("button", { name: "Reconnect" }).click();
  await lab.getByRole("button", { name: "Deliver pending edits" }).click();
  await expect(lab.getByLabel("Maya text CRSAT")).toBeVisible();
  await expect(lab.getByLabel("Ravi text CRSAT")).toBeVisible();
  await expect(lab.getByRole("status")).toContainText("Both replicas have converged");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
