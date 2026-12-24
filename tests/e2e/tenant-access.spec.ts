import { expect, test } from "@playwright/test";

test("workspace access lab enforces tenant, role, and entitlement in a narrow viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/multi-tenant-workspace-and-entitlements");
  const lab = page.getByRole("region", { name: "Workspace access lab" });
  const status = lab.getByRole("status");

  await expect(status).toContainText("Denied in this simulation");
  await lab.getByLabel("Workspace plan").selectOption("pro");
  await expect(status).toContainText("Allowed in this simulation");
  await lab.getByLabel("Resource belongs to").selectOption("beta");
  await expect(status).toContainText("Denied in this simulation");
  await lab.getByLabel("Membership role").selectOption("owner");
  await expect(status).toContainText("Denied in this simulation");
  await lab.getByLabel("Resource belongs to").selectOption("alpha");
  await expect(status).toContainText("Allowed in this simulation");

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
