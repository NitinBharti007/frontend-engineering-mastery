import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const chapter = "/learn/system-design-architecture/mutations-and-consistency";

async function advance(lab: Locator, count: number) {
  for (let step = 0; step < count; step++) {
    await lab.getByRole("button", { name: "Next step", exact: true }).click();
  }
}

async function controlsFit(lab: Locator) {
  await lab.scrollIntoViewIfNeeded();
  const result = await lab.evaluate((element) => {
    const failures: string[] = [];
    const minHeight = matchMedia("(max-width: 767px), (any-pointer: coarse)").matches ? 44 : 36;
    for (const group of element.querySelectorAll(".story-choice-grid, .story-action-row")) {
      const bounds = group.getBoundingClientRect();
      const buttons = Array.from(group.querySelectorAll("button"));
      if (!buttons.length) failures.push("No controls");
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
          failures.push(label + ": invalid bounds");
        }
        if (getComputedStyle(button).flexGrow !== "0") failures.push(label + ": stretched");
        for (const other of buttons.slice(index + 1)) {
          const second = other.getBoundingClientRect();
          const x = Math.min(rect.right, second.right) - Math.max(rect.left, second.left);
          const y = Math.min(rect.bottom, second.bottom) - Math.max(rect.top, second.top);
          if (x > 1 && y > 1) failures.push(label + ": overlapping control");
        }
      }
    }
    if (element.scrollWidth > element.clientWidth + 1) failures.push("Lab overflow");
    return failures;
  });
  expect(result).toEqual([]);
  const reset = lab.getByRole("button", { name: "Reset", exact: true });
  expect((await reset.boundingBox())!.width).toBeLessThanOrEqual(90);
}

const scenarios = [
  {
    lab: "Concurrent rollback lab",
    unsafe: "Rollback erased B",
    safeChoice: "Remove failed operation",
    safe: "Accepted edit B preserved",
    steps: 4,
  },
  {
    lab: "Acknowledgement order lab",
    unsafe: "Late response regressed the view",
    safeChoice: "Guard revision and coverage",
    safe: "Newest revision preserved",
    steps: 4,
  },
  {
    lab: "Temporary task lab",
    unsafe: "Duplicate task rows",
    safeChoice: "Reconcile task identity",
    safe: "One stable task row",
    steps: 4,
  },
  {
    lab: "Duplicate submission lab",
    unsafe: "4 total orders",
    safeChoice: "Scoped idempotency key",
    safe: "2 total orders",
    steps: 4,
  },
  {
    lab: "Version conflict lab",
    unsafe: "Lost update",
    safeChoice: "Check version before save",
    safe: "Reviewed change saved",
    steps: 3,
  },
  {
    lab: "Read-your-writes lab",
    unsafe: "Read-your-writes violated",
    safeChoice: "Require confirmed revision",
    safe: "Confirmed write retained",
    steps: 2,
  },
];

test("mutation workshops reproduce and repair every failure path", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(chapter);
  const feedback = page.getByRole("region", { name: "Mutation feedback lab" });
  await advance(feedback, 1);
  await expect(feedback.getByRole("status")).toContainText("Optimistic update");
  await advance(feedback, 1);
  await expect(feedback.getByRole("status")).toContainText("Save confirmed");
  await feedback.getByRole("button", { name: "Wait for confirmation" }).click();
  await advance(feedback, 1);
  await expect(feedback.getByRole("status")).toContainText("Waiting for confirmation");
  await feedback.getByRole("button", { name: "Optimistic · rejection" }).click();
  await advance(feedback, 2);
  await expect(feedback.getByRole("status")).toContainText("Rejected · Rolled back");
  await feedback.getByRole("button", { name: "Lost response" }).click();
  await advance(feedback, 2);
  await expect(feedback.getByRole("status")).toContainText("Outcome unknown");
  await advance(feedback, 1);
  await expect(feedback.getByRole("status")).toContainText("Confirmed state restored");
  await expect(feedback.getByText("Compare final outcomes", { exact: true })).toBeVisible();
  await expect(
    feedback.getByText("Lost response: Confirmed state restored (selected)", { exact: true }),
  ).toBeVisible();

  for (const scenario of scenarios) {
    const lab = page.getByRole("region", { name: scenario.lab, exact: true });
    await advance(lab, scenario.steps);
    await expect(lab.getByRole("status")).toContainText(scenario.unsafe);
    await lab.getByRole("button", { name: scenario.safeChoice }).click();
    await advance(lab, scenario.steps);
    await expect(lab.getByRole("status")).toContainText(scenario.safe);
    await lab.getByRole("button", { name: "Previous step" }).click();
    await expect(lab.getByRole("button", { name: "Next step" })).toBeEnabled();
    await lab.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(lab.getByRole("button", { name: "Previous step" })).toBeDisabled();
    await expect(lab.getByText("Compare final outcomes", { exact: true })).toHaveCount(0);
  }
  const experiment = page.getByRole("region", { name: "JavaScript experiment" });
  await experiment.getByRole("button", { name: "Run code" }).click();
  await expect(experiment.locator(".core-console pre")).toContainText("Design task API");
  await expect(experiment.locator(".core-console pre")).toContainText("done");
});

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("mutation controls fit compactly at " + width + "px", async ({ page }, info) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);

    const feedback = page.getByRole("region", { name: "Mutation feedback lab" });
    await expect(feedback).toBeVisible();
    await feedback.getByRole("button", { name: "Lost response" }).click();
    const reset = feedback.getByRole("button", { name: "Reset", exact: true });
    const next = feedback.getByRole("button", { name: "Next step", exact: true });
    await page.keyboard.press("Tab");
    await expect(reset).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(next).toBeFocused();
    await expect(next).toHaveCSS("outline-style", "solid");
    await next.press("Enter");
    await next.press("Enter");
    await expect(feedback.getByRole("status")).toContainText("Outcome unknown");
    await controlsFit(feedback);

    for (const scenario of scenarios) {
      const lab = page.getByRole("region", { name: scenario.lab, exact: true });
      await lab.getByRole("button", { name: scenario.safeChoice }).click();
      await advance(lab, scenario.steps);
      await expect(lab.getByRole("status")).toContainText(scenario.safe);
      await controlsFit(lab);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width === 360 || width === 1280) {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(result.violations.map((item) => item.id)).toEqual([]);
      await info.attach("mutation-feedback-" + width, {
        body: await feedback.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test.describe("touchscreen mutation controls", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  for (const width of [320, 390]) {
    test("duplicate submission can be explored by touch at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(chapter);
      const lab = page.getByRole("region", { name: "Duplicate submission lab" });
      await lab.getByRole("button", { name: "Scoped idempotency key" }).tap();
      const next = lab.getByRole("button", { name: "Next step" });
      await expect(next).toHaveCSS("min-height", "44px");
      for (let step = 0; step < 4; step++) await next.tap();
      await expect(lab.getByRole("status")).toContainText("2 total orders");
      await expect(next).toBeDisabled();
      await controlsFit(lab);
    });
  }
});
