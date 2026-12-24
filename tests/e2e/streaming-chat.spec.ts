import { expect, test } from "@playwright/test";

test("streaming chat lab handles partial response, failure, and retry on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/learn/system-design-architecture/streaming-ai-chat-interface");
  const lab = page.getByRole("region", { name: "Streaming chat lab" });
  await lab.getByRole("button", { name: "Start / retry" }).click();
  await lab.getByRole("button", { name: "Receive next chunk" }).click();
  await expect(lab.getByRole("status")).toContainText("State: streaming");
  await lab.getByRole("button", { name: "Simulate disconnect" }).click();
  await expect(lab.getByRole("status")).toContainText("State: failed");
  await expect(lab).toContainText("A ");
  await lab.getByRole("button", { name: "Start / retry" }).click();
  await expect(lab.getByRole("status")).toContainText("Attempt: 2");
  await expect(lab.getByRole("status")).toContainText("Chunks received: 0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
