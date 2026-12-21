import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/real-time-systems";
for (const width of [320, 390, 768, 1440]) {
  test("real-time workshops respond and fit at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 390 ? "dark" : "light",
    });
    await page.goto(chapter);
    const lab = (name: string) => page.getByRole("region", { name, exact: true });
    const transport = lab("Transport comparison lab");
    await transport.getByRole("button", { name: "WebSocket" }).click();
    await expect(transport).toContainText("both directions");
    const order = lab("Event ordering lab");
    await order.getByRole("button", { name: "Receive e5 · v5" }).click();
    await expect(order.getByRole("status")).toContainText("Applied event");
    await order.getByRole("button", { name: "Replay e5 · v5" }).click();
    await expect(order.getByRole("status")).toContainText("Duplicate");
    await order.getByRole("button", { name: "Receive e7 · v7" }).click();
    await expect(order.getByRole("status")).toContainText("Gap");
    const retry = lab("Reconnect and resume lab");
    await retry.getByRole("button", { name: "Session valid" }).click();
    await expect(retry.getByRole("status")).toContainText("reauthenticate");
    const presence = lab("Presence heartbeat lab");
    for (let i = 0; i < 4; i++)
      await presence.getByRole("button", { name: "Advance 10 seconds" }).click();
    await expect(presence.getByRole("status")).toContainText("Possibly disconnected");
    const pressure = lab("Backpressure lab");
    await expect(pressure.getByRole("status")).toContainText("Coalesce");
    for (const region of [transport, order, retry, presence, pressure]) {
      await expect(region).toBeVisible();
      const overflow = await region.evaluate(
        (el) =>
          el.scrollWidth > el.clientWidth + 1 ||
          Array.from(el.querySelectorAll("button")).some(
            (b) => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().height < 35,
          ),
      );
      expect(overflow).toBe(false);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width === 390) {
      const scan = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(scan.violations.map((v) => v.id)).toEqual([]);
    }
  });
}
