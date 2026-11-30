import { expect, test } from "@playwright/test";

const chapter =
  "/learn/system-design-architecture/requirements-constraints-and-capacity-estimation";

test("capacity lab recomputes origin load and retains client delivery", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "Capacity estimate lab" });
  const status = lab.getByRole("status");
  await expect(status).toContainText("34.72");
  await expect(status).toContainText("13.89");
  await expect(status).toContainText("12.00");
  await lab.getByLabel("Shared-cache hits (%)").selectOption("100");
  await expect(status).toContainText("0.00 origin requests/second");
  await expect(status).toContainText("12.00");
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(status).toContainText("13.89 origin requests/second");
  await lab.getByLabel("Daily active users").selectOption("1000000");
  await expect(status).toContainText("347.22 incoming requests/second");
});

test("latency lab reveals a slow minority with the same average", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "Latency distribution lab" });
  const status = lab.getByRole("status");
  await expect(status).toContainText("340 ms");
  await expect(status).toContainText("4000 ms");
  await expect(status).toContainText("95%");
  await lab.getByRole("button", { name: "Steady requests" }).click();
  await expect(status).toContainText("340 ms");
  await expect(status).toContainText("100%");
  await lab.getByLabel("Readiness target (ms)").selectOption("200");
  await expect(status).toContainText("0%");
  await lab.getByRole("button", { name: "Reset" }).click();
  await expect(status).toContainText("95%");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});

test("percentile selection explains the actual ranked sample", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "Latency distribution lab" });
  await lab.getByRole("button", { name: "p99", exact: true }).click();
  await expect(lab.getByRole("status")).toContainText("Rank 99 is 4000 ms");
  await expect(lab.locator('[data-rank="true"]')).toHaveText("99");
  await lab.getByRole("button", { name: "Steady requests" }).click();
  await expect(lab.getByRole("status")).toContainText("Rank 99 is 340 ms");
});
