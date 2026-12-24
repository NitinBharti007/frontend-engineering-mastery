import { expect, test } from "@playwright/test";

test("resumable transfer lab retains acknowledged chunks after a failure", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/file-explorer-and-resumable-transfers");
  const lab = page.getByRole("region", { name: "Resumable transfer lab" });

  await lab.getByRole("button", { name: "Upload next chunk" }).click();
  await lab.getByRole("button", { name: "Server acknowledges" }).click();
  await expect(lab).toContainText("Confirmed: 1 of 4 chunks");
  await lab.getByRole("button", { name: "Upload next chunk" }).click();
  await lab.getByRole("button", { name: "Network failure" }).click();
  await expect(lab).toContainText("Confirmed: 1 of 4 chunks");
  await lab.getByLabel("Simulate offline connection").check();
  await expect(lab.getByRole("button", { name: "Upload next chunk" })).toBeDisabled();
  await lab.getByLabel("Simulate offline connection").uncheck();
  await lab.getByRole("button", { name: "Reconnect / resume" }).click();
  await lab.getByRole("button", { name: "Upload next chunk" }).click();
  await lab.getByRole("button", { name: "Server acknowledges" }).click();
  await expect(lab).toContainText("Confirmed: 2 of 4 chunks");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
