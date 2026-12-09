import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const chapter = "/learn/system-design-architecture/browser-rendering-and-performance";

async function controlsFit(lab: Locator) {
  await expect(lab).toBeVisible();
  const groups = lab.locator(".story-choice-grid:has(> button), .story-action-row");
  await expect(groups.first()).toBeVisible();
  for (const group of await groups.all()) {
    await group.scrollIntoViewIfNeeded();
    for (const button of await group.locator("button").all()) await expect(button).toBeVisible();
    const failures = await group.evaluate((element) => {
      const errors: string[] = [];
      const bounds = element.getBoundingClientRect();
      const buttons = Array.from(element.querySelectorAll("button"));
      const minHeight = matchMedia("(max-width: 767px), (any-pointer: coarse)").matches ? 44 : 36;
      if (!buttons.length) errors.push("Missing controls");
      for (const [index, button] of buttons.entries()) {
        const rect = button.getBoundingClientRect();
        if (
          rect.height < minHeight - 0.01 ||
          rect.width < 43.99 ||
          rect.left < bounds.left - 1 ||
          rect.right > bounds.right + 1 ||
          rect.top < bounds.top - 1 ||
          rect.bottom > bounds.bottom + 1 ||
          button.scrollWidth > button.clientWidth + 1 ||
          button.scrollHeight > button.clientHeight + 1 ||
          getComputedStyle(button).flexGrow !== "0"
        )
          errors.push(button.textContent + ": invalid bounds");
        for (const other of buttons.slice(index + 1)) {
          const second = other.getBoundingClientRect();
          const x = Math.min(rect.right, second.right) - Math.max(rect.left, second.left);
          const y = Math.min(rect.bottom, second.bottom) - Math.max(rect.top, second.top);
          if (x > 1 && y > 1) errors.push(button.textContent + ": overlap");
        }
      }
      return errors;
    });
    expect(failures).toEqual([]);
  }
  const reset = lab.getByRole("button", { name: "Reset", exact: true });
  expect((await reset.boundingBox())!.width).toBeLessThanOrEqual(90);
  expect(await lab.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
    true,
  );
}

async function expectSampleWidths(lab: Locator, width: number) {
  const samples = lab.locator("[data-layout-sample]");
  await expect(samples).toHaveCount(6);
  for (const sample of await samples.all()) {
    await expect(sample).toHaveCSS("transition-property", "none");
  }
  expect(
    await samples.evaluateAll((items) => items.map((item) => (item as HTMLElement).offsetWidth)),
  ).toEqual(Array(6).fill(width));
}

async function exerciseLayout(lab: Locator) {
  await expectSampleWidths(lab, 48);
  await lab.getByRole("button", { name: "Run experiment" }).click();
  await expect(lab.getByRole("status")).toContainText("Read-after-write groups: 6");
  await expect(lab.getByRole("status")).toContainText("72, 72, 72, 72, 72, 72px");
  await expectSampleWidths(lab, 72);
  await lab.getByRole("button", { name: "All writes, then reads" }).click();
  await expectSampleWidths(lab, 48);
  await lab.getByRole("button", { name: "Run experiment" }).click();
  await expect(lab.getByRole("status")).toContainText("Read-after-write groups: 1");
  await expect(lab.getByRole("status")).toContainText("72, 72, 72, 72, 72, 72px");
  await expectSampleWidths(lab, 72);
}

test("browser performance workshops demonstrate each repair", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(chapter);
  const pipeline = page.getByRole("region", { name: "Browser pipeline lab" });
  const next = pipeline.getByRole("button", { name: "Next step" });
  for (let step = 0; step < 5; step++) await next.click();
  await expect(pipeline.getByRole("status")).toContainText("Frame presented");
  await expect(next).toBeDisabled();
  await pipeline.getByRole("button", { name: "Previous step" }).click();
  await expect(pipeline.getByRole("status")).toContainText("Drawing prepared");
  await pipeline.getByRole("button", { name: "Reset" }).click();
  await expect(pipeline.getByRole("status")).toContainText("Document tree");

  const change = page.getByRole("region", { name: "Rendering change lab" });
  await change.getByRole("button", { name: "Apply change" }).click();
  await expect(change.getByRole("status")).toContainText("Geometry changed");
  await change.getByRole("button", { name: "Change background" }).click();
  await change.getByRole("button", { name: "Apply change" }).click();
  await expect(change.getByRole("status")).toContainText("neighboring card stays in place");
  await change.getByRole("button", { name: "Move with transform" }).click();
  await change.getByRole("button", { name: "Apply change" }).click();
  await expect(change.getByRole("status")).toContainText("without moving the neighbor");

  const layout = page.getByRole("region", { name: "Layout read and write lab" });
  await exerciseLayout(layout);
  await layout.getByRole("button", { name: "Reset" }).click();
  await expectSampleWidths(layout, 48);

  const thread = page.getByRole("region", { name: "Main thread lab" });
  await thread.getByRole("button", { name: "Reveal timeline" }).click();
  await expect(thread.getByRole("status")).toContainText("70 ms");
  await thread.getByRole("button", { name: "Yield between chunks" }).click();
  await thread.getByRole("button", { name: "120 Hz" }).click();
  await thread.getByRole("button", { name: "Reveal timeline" }).click();
  await expect(thread.getByRole("status")).toContainText("10 ms");
  await expect(thread.getByRole("status")).toContainText(
    "60 ms less modeled click-to-display delay",
  );
  await expect(
    thread.getByText("Display refresh interval: 8.33 ms", { exact: true }),
  ).toBeVisible();

  const memory = page.getByRole("region", { name: "Memory lifecycle lab" });
  for (let index = 0; index < 2; index++) {
    await memory.getByRole("button", { name: "Open editor" }).click();
    await memory.getByRole("button", { name: "Close editor" }).click();
  }
  await expect(memory.getByRole("status")).toContainText("Retained closed-editor objects: 6");
  await expect(memory.getByRole("status")).toContainText("Closed sessions: 2");
  await memory.getByRole("button", { name: "Release references" }).click();
  await memory.getByRole("button", { name: "Open editor" }).click();
  await memory.getByRole("button", { name: "Close editor" }).click();
  await expect(memory.getByRole("status")).toContainText("Retained closed-editor objects: 0");

  const vitals = page.getByRole("region", { name: "Web vitals lab" });
  await expect(vitals.getByRole("status")).toContainText("0 of 3 metrics");
  for (const name of ["Improve main image", "Improve filter response", "Reserve banner space"]) {
    await vitals.getByRole("button", { name }).click();
    await expect(vitals.getByRole("status")).toContainText("1 of 3 metrics");
  }
  await vitals.getByRole("button", { name: "Apply all fixes" }).click();
  await expect(vitals.getByRole("status")).toContainText("3 of 3 metrics");

  const budget = page.getByRole("region", { name: "Performance budget lab" });
  await budget.getByRole("button", { name: "Heavy editor added" }).click();
  await expect(budget.getByRole("status")).toContainText("Candidate exceeds budget");
  await budget.getByRole("button", { name: "Split editor module" }).click();
  await expect(budget.getByRole("status")).toContainText("Candidate within budget");

  const experiment = page.getByRole("region", { name: "JavaScript experiment" });
  await experiment.getByRole("button", { name: "Run code" }).click();
  await expect(experiment.locator(".core-console pre")).toContainText("1, 3, 4, 7, 9");
});

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("browser performance controls fit at " + width + "px", async ({ page }, info) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);
    const pipeline = page.getByRole("region", { name: "Browser pipeline lab" });
    await pipeline.getByRole("button", { name: "Next step" }).click();
    await page.keyboard.press("Shift+Tab");
    await expect(pipeline.getByRole("button", { name: "Reset", exact: true })).toBeFocused();
    await expect(pipeline.getByRole("button", { name: "Reset", exact: true })).toHaveCSS(
      "outline-style",
      "solid",
    );
    for (let step = 1; step < 5; step++)
      await pipeline.getByRole("button", { name: "Next step" }).click();
    await controlsFit(pipeline);
    const change = page.getByRole("region", { name: "Rendering change lab" });
    await change.getByRole("button", { name: "Move with transform" }).click();
    await change.getByRole("button", { name: "Apply change" }).click();
    await controlsFit(change);
    const layout = page.getByRole("region", { name: "Layout read and write lab" });
    await exerciseLayout(layout);
    await controlsFit(layout);
    const thread = page.getByRole("region", { name: "Main thread lab" });
    await thread.getByRole("button", { name: "Yield between chunks" }).click();
    await thread.getByRole("button", { name: "Reveal timeline" }).click();
    await controlsFit(thread);
    const memory = page.getByRole("region", { name: "Memory lifecycle lab" });
    await memory.getByRole("button", { name: "Open editor" }).click();
    await memory.getByRole("button", { name: "Close editor" }).click();
    await controlsFit(memory);
    const vitals = page.getByRole("region", { name: "Web vitals lab" });
    await vitals.getByRole("button", { name: "Apply all fixes" }).click();
    await controlsFit(vitals);
    const budget = page.getByRole("region", { name: "Performance budget lab" });
    await budget.getByRole("button", { name: "Heavy editor added" }).click();
    await controlsFit(budget);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width === 360 || width === 1280) {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(result.violations.map((item) => item.id)).toEqual([]);
      await info.attach("browser-layout-" + width, {
        body: await layout.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test.describe("touchscreen performance controls", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  for (const width of [320, 390]) {
    test("layout comparison works by touch at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(chapter);
      const layout = page.getByRole("region", { name: "Layout read and write lab" });
      await layout.getByRole("button", { name: "All writes, then reads" }).tap();
      const run = layout.getByRole("button", { name: "Run experiment" });
      await expect(run).toHaveCSS("min-height", "44px");
      await run.tap();
      await expect(layout.getByRole("status")).toContainText("Read-after-write groups: 1");
      await expect(layout.getByRole("status")).toContainText("72, 72, 72, 72, 72, 72px");
      await expectSampleWidths(layout, 72);
      await controlsFit(layout);
    });
  }
});
