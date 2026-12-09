import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const chapter = "/learn/system-design-architecture/caching-and-invalidation";

async function advance(lab: Locator, count: number) {
  for (let step = 0; step < count; step++) {
    await lab.getByRole("button", { name: "Next step", exact: true }).click();
  }
}

async function expectControlsFit(lab: Locator) {
  const failures = await lab.evaluate((element) => {
    const errors: string[] = [];
    const minHeight = matchMedia("(max-width: 767px), (any-pointer: coarse)").matches ? 44 : 36;
    for (const group of element.querySelectorAll(".story-choice-grid, .story-action-row")) {
      const bounds = group.getBoundingClientRect();
      const buttons = Array.from(group.querySelectorAll("button"));
      for (const [index, button] of buttons.entries()) {
        const rect = button.getBoundingClientRect();
        const label = button.textContent?.trim() || "Button";
        if (
          rect.height < minHeight - 0.01 ||
          rect.width < 43.99 ||
          rect.left < bounds.left - 1 ||
          rect.right > bounds.right + 1 ||
          rect.top < bounds.top - 1 ||
          rect.bottom > bounds.bottom + 1 ||
          button.scrollWidth > button.clientWidth + 1 ||
          button.scrollHeight > button.clientHeight + 1
        ) {
          errors.push(label + ": invalid bounds");
        }
        for (const other of buttons.slice(index + 1)) {
          const second = other.getBoundingClientRect();
          const x = Math.min(rect.right, second.right) - Math.max(rect.left, second.left);
          const y = Math.min(rect.bottom, second.bottom) - Math.max(rect.top, second.top);
          if (x > 1 && y > 1) errors.push(label + ": overlaps another control");
        }
      }
    }
    if (element.scrollWidth > element.clientWidth + 1) errors.push("Lab overflow");
    return errors;
  });
  expect(failures).toEqual([]);
}

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("caching workshops produce correct results at " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);
    const http = page.getByRole("region", { name: "HTTP cache lab" });
    const open = http.getByRole("button", { name: "Open product" });
    await open.click();
    await expect(http.getByRole("status")).toContainText("200 OK");
    await open.click();
    await expect(http.getByRole("status")).toContainText("Fresh cache hit");
    await http.getByRole("button", { name: "Advance 30 seconds" }).click();
    await open.click();
    await expect(http.getByRole("status")).toContainText("304 Not Modified");
    await expect(http.getByRole("status")).toContainText("Product bodies transferred: 1");
    await http.getByRole("button", { name: "Change origin price" }).click();
    await open.click();
    await expect(http.getByText("Displayed price: ₹1299", { exact: true })).toBeVisible();
    await http.getByRole("button", { name: "Advance 30 seconds" }).click();
    await open.click();
    await expect(http.getByText("Displayed price: ₹1499", { exact: true })).toBeVisible();
    await expectControlsFit(http);

    const refresh = page.getByRole("region", { name: "Stale refresh lab" });
    await advance(refresh, 3);
    await expect(refresh.getByRole("status")).toContainText("Fresh task");
    await refresh.getByRole("button", { name: "Background refresh fails" }).click();
    await page.keyboard.press("Tab");
    await expect(refresh.getByRole("button", { name: "Reset" })).toBeFocused();
    await page.keyboard.press("Tab");
    const next = refresh.getByRole("button", { name: "Next step" });
    await expect(next).toBeFocused();
    await expect(next).toHaveCSS("outline-style", "solid");
    for (let step = 0; step < 4; step++) await next.press("Enter");
    await expect(refresh.getByRole("status")).toContainText("Expired · Reload required");
    await expect(refresh.getByRole("status")).toContainText(
      "Time since last successful read: 46 seconds",
    );
    await expectControlsFit(refresh);

    const keys = page.getByRole("region", { name: "Cache key lab" });
    await keys.getByRole("button", { name: "Open Alpha task" }).click();
    await keys.getByRole("button", { name: "Open Beta task" }).click();
    await expect(keys.getByRole("status")).toContainText("Wrong workspace data");
    await expect(keys.getByRole("status")).toContainText("Expected task: Plan beta release");
    await keys.getByRole("button", { name: "Workspace-scoped key" }).click();
    await keys.getByRole("button", { name: "Open Alpha task" }).click();
    await keys.getByRole("button", { name: "Open Beta task" }).click();
    await expect(keys.getByRole("status")).toContainText("Correct workspace data");
    await expect(keys.getByText("Displayed task: Plan beta release")).toBeVisible();
    await expectControlsFit(keys);

    const invalidation = page.getByRole("region", { name: "TaskSpace invalidation lab" });
    await advance(invalidation, 3);
    await expect(invalidation.getByRole("status")).toContainText("3 outdated cached view(s)");
    await invalidation.getByRole("button", { name: "Invalidate all affected queries" }).click();
    await advance(invalidation, 3);
    await expect(invalidation.getByRole("status")).toContainText("0 outdated cached view(s)");
    await expect(invalidation.getByRole("status")).toContainText(
      "Additional reads after invalidation: 4",
    );
    await expectControlsFit(invalidation);

    const eviction = page.getByRole("region", { name: "Cache eviction lab" });
    for (const key of ["A", "B", "A", "C"]) {
      await eviction.getByRole("button", { name: "Open task " + key }).click();
    }
    await expect(eviction.getByRole("status")).toContainText("Evicted task B");
    await expect(eviction.getByRole("status")).toContainText("Task B was least recently used");
    await expectControlsFit(eviction);
    const experiment = page.getByRole("region", { name: "JavaScript experiment" });
    await experiment.getByRole("button", { name: "Run code" }).click();
    await expect(experiment.locator(".core-console pre")).toContainText("Origin reads: 1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width === 360 || width === 1280) {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(result.violations.map((item) => item.id)).toEqual([]);
      await info.attach("cache-invalidation-" + width, {
        body: await invalidation.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test.describe("touchscreen caching controls", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  for (const width of [320, 390]) {
    test("cache policy and product actions can be tapped at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(chapter);
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
      const http = page.getByRole("region", { name: "HTTP cache lab" });
      await http.getByRole("button", { name: "Private cache · no-cache" }).tap();
      const open = http.getByRole("button", { name: "Open product" });
      await expect(open).toHaveCSS("min-height", "44px");
      await expect(open).toHaveCSS("flex-grow", "0");
      await open.tap();
      await open.tap();
      await expect(http.getByRole("status")).toContainText("304 Not Modified");
      await http.getByRole("button", { name: "Do not store · no-store" }).tap();
      await open.tap();
      await open.tap();
      await expect(http.getByRole("status")).toContainText("Product bodies transferred: 2");
      await expectControlsFit(http);
    });
  }
});
