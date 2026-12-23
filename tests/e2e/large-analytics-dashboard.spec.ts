import { expect, test } from "@playwright/test";

test("analytics dashboard lab keeps filters, KPI, chart and table consistent at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/large-analytics-dashboard");
  const lab = page.getByRole("region", { name: "Analytics dashboard workshop" });
  await expect(lab).toBeVisible();
  await expect(lab.getByText("Revenue:", { exact: false })).toBeVisible();
  await lab.getByLabel("Date range").selectOption("30");
  await expect(lab.getByText("Waiting for matching data.", { exact: false })).toBeVisible();
  await expect(lab.getByRole("img", { name: /Daily revenue trend/ })).toHaveCount(0);
  await lab.getByRole("button", { name: "Deliver obsolete response" }).click();
  await expect(lab.getByText("Obsolete responses ignored: 1", { exact: false })).toBeVisible();
  await lab.getByRole("button", { name: "Resolve current request" }).click();
  await expect(lab.getByRole("img", { name: /30 days/ })).toBeVisible();
  await lab.getByText("Accessible daily revenue table").click();
  await expect(lab.getByRole("row")).toHaveCount(31);
  await lab.getByLabel("Device").selectOption("mobile");
  await lab.getByRole("button", { name: "Simulate API error" }).click();
  await expect(
    lab.getByText("Unable to load the requested dashboard.", { exact: false }),
  ).toBeVisible();
  await lab.getByRole("button", { name: "Retry request" }).click();
  await expect(lab.getByText("Snapshot: demo-30-mobile", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
