import { expect, test, type Locator } from "@playwright/test";

const chapter = "/learn/system-design-architecture/fetching-concurrency-and-resilience";
const api = "/learn/system-design-architecture/api-design-and-client-server-integration";

async function expectButtonsFit(group: Locator) {
  // Streamed chapter content can exist before its controls are laid out.
  await expect(group).toBeVisible();
  await group.scrollIntoViewIfNeeded();
  const controls = group.locator("button");
  await expect(controls.first()).toBeVisible();
  for (const button of await controls.all()) await expect(button).toBeVisible();

  const failures = await group.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const buttons = Array.from(element.querySelectorAll("button"));
    const errors: string[] = [];
    const minHeight = matchMedia("(max-width: 767px), (any-pointer: coarse)").matches ? 44 : 36;

    for (const [index, button] of buttons.entries()) {
      const rect = button.getBoundingClientRect();
      const label = button.textContent?.trim() || "Unnamed button";
      if (rect.height < minHeight - 0.01 || rect.width < 43.99) {
        errors.push(label + ": small target");
      }
      if (
        rect.left < bounds.left - 1 ||
        rect.right > bounds.right + 1 ||
        rect.top < bounds.top - 1 ||
        rect.bottom > bounds.bottom + 1
      ) {
        errors.push(label + ": outside controls");
      }
      if (button.scrollWidth > button.clientWidth + 1) errors.push(label + ": clipped label");
      if (button.scrollHeight > button.clientHeight + 1) errors.push(label + ": clipped height");

      for (const other of buttons.slice(index + 1)) {
        const second = other.getBoundingClientRect();
        const overlapX = Math.min(rect.right, second.right) - Math.max(rect.left, second.left);
        const overlapY = Math.min(rect.bottom, second.bottom) - Math.max(rect.top, second.top);
        if (overlapX > 1 && overlapY > 1) errors.push(label + ": overlapping button");
      }
    }

    if (!buttons.length) errors.push("No controls found");
    return errors;
  });
  expect(failures).toEqual([]);
}

const controls = [
  ".story-choice-grid",
  ".story-action-row",
  ".core-quiz > .core-row:has(> button)",
  ".learning-experiment .core-code-head > .core-row",
].join(", ");

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("lesson buttons fit and retain their labels at " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);

    await expect(
      page.getByRole("heading", { name: "Fetching, Concurrency and Resilience", exact: true }),
    ).toBeVisible();
    const groups = page.locator(".fem-mdx").locator(controls);
    // Five labs have two groups each, plus seven quizzes and one editor.
    await expect(groups).toHaveCount(18);
    for (const group of await groups.all()) await expectButtonsFit(group);

    const schedule = page.getByRole("region", { name: "Request scheduling lab" });
    const parallel = schedule.getByRole("button", { name: "All at once", exact: true });
    await expect(parallel).toBeVisible();
    await expect(parallel).toHaveCSS("flex-grow", "0");
    expect((await parallel.boundingBox())!.width).toBeLessThanOrEqual(140);

    const race = page.getByRole("region", { name: "Search race lab" });
    await race.getByRole("button", { name: "Cancel old request + guard" }).click();
    const next = race.getByRole("button", { name: "Next step", exact: true });
    // A mouse click followed by focus() does not establish keyboard modality.
    // Tab through the actual controls; the previous step starts disabled.
    const reset = race.getByRole("button", { name: "Reset", exact: true });
    const target = width < 768 ? 44 : 36;
    await expect(reset).toHaveCSS("min-height", target + "px");
    await expect(reset).toHaveCSS("flex-grow", "0");
    await expect(next).toHaveCSS("flex-grow", "0");
    expect((await reset.boundingBox())!.width).toBeLessThanOrEqual(90);
    expect((await reset.boundingBox())!.height).toBeLessThanOrEqual(target + 1);
    expect((await next.boundingBox())!.width).toBeLessThanOrEqual(140);
    await page.keyboard.press("Tab");
    await expect(reset).toBeFocused();
    await expect(reset).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Tab");
    await expect(next).toBeFocused();
    await expect(next).toHaveCSS("outline-style", "solid");
    await expect(next).toHaveCSS("outline-width", "2px");
    expect(await next.evaluate((button) => button.matches(":focus-visible"))).toBe(true);
    for (let step = 0; step < 4; step++) {
      await next.press("Enter");
      await expectButtonsFit(race.locator(".story-action-row"));
    }
    await expect(next).toBeDisabled();
    await race.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(next).toBeEnabled();

    const board = page.getByRole("region", { name: "TaskSpace recovery lab" });
    await board.getByRole("button", { name: "Load board" }).click();
    await expectButtonsFit(board.locator(".story-action-row"));
    await board.getByRole("button", { name: "Retry failed section" }).click();
    await expectButtonsFit(board.locator(".story-action-row"));

    const quiz = page.locator(".core-quiz").first();
    await quiz.locator("label").first().click();
    await quiz.getByRole("button", { name: "Check answer" }).click();
    await expectButtonsFit(quiz.locator(".core-row:has(> button)"));

    const experiment = page.getByRole("region", { name: "JavaScript experiment" });
    await experiment.getByRole("button", { name: "Run code" }).click();
    await expect(experiment.locator(".core-console pre")).toContainText("Review data model");
    await expectButtonsFit(experiment.locator(".core-code-head > .core-row"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );

    if (width === 320 || width === 360 || width === 1280) {
      await info.attach("lesson-buttons-" + width, {
        body: await race.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }

    if (width === 320 || width === 1280) {
      await page.goto(api);
      const legacy = page.getByRole("region", { name: "API exchange lab" });
      for (const group of await legacy.locator(".story-choice-grid, .story-action-row").all()) {
        await expectButtonsFit(group);
      }
    }
  });
}

test.describe("touchscreen lesson actions", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  for (const width of [320, 390]) {
    test(
      "long choice labels and step buttons can be tapped at " + width + "px",
      async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(chapter);
        expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
        const race = page.getByRole("region", { name: "Search race lab" });
        await race.getByRole("button", { name: "Cancel old request + guard" }).tap();
        await expect(
          race.getByRole("button", { name: "Cancel old request + guard" }),
        ).toHaveAttribute("aria-pressed", "true");
        const next = race.getByRole("button", { name: "Next step" });
        await expect(next).toHaveCSS("min-height", "44px");
        await expect(next).toHaveCSS("flex-grow", "0");
        for (let step = 0; step < 4; step++) await next.tap();
        await expect(race.getByRole("status")).toContainText("Latest result preserved");
        await expect(next).toBeDisabled();
        await race.getByRole("button", { name: "Reset", exact: true }).tap();
        await expect(next).toBeEnabled();
        await expectButtonsFit(race.locator(".story-choice-grid"));
        await expectButtonsFit(race.locator(".story-action-row"));
      },
    );
  }
});
