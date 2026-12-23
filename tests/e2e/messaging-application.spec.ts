import { expect, test } from "@playwright/test";

test("messaging lab teaches offline queue, stable IDs and delivery states", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/messaging-application");
  const lab = page.getByRole("region", { name: "Messaging delivery workshop" });
  await expect(lab).toBeVisible();
  await lab.getByRole("button", { name: "Send message" }).click();
  await expect(lab.getByText("sending · local-1")).toBeVisible();
  await lab.getByRole("button", { name: "Server ACK" }).click();
  await expect(lab.getByText("sent · local-1 · server-local-1")).toBeVisible();
  await lab.getByRole("button", { name: "Device delivered" }).click();
  await expect(lab.getByText("delivered · local-1 · server-local-1")).toBeVisible();
  await lab.getByRole("button", { name: "Read receipt" }).click();
  await expect(lab.getByText("read · local-1 · server-local-1")).toBeVisible();
  await lab.getByRole("button", { name: "Go offline" }).click();
  await lab.getByRole("textbox", { name: "Message to Ravi" }).fill("Please call later");
  await lab.getByRole("button", { name: "Send message" }).click();
  await expect(lab.getByText("queued · local-2")).toBeVisible();
  await lab.getByRole("button", { name: "Reconnect" }).click();
  await expect(lab.getByText("sending · local-2")).toBeVisible();
  await lab.getByRole("button", { name: "Server ACK" }).click();
  await expect(lab.getByText("sent · local-2 · server-local-2")).toBeVisible();
  await expect(lab.locator("li")).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
