import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const chapter = "/learn/system-design-architecture/resource-delivery-and-scaling";

const scenarios = [
  {
    label: "Edge delivery lab",
    choice: "Fresh public cache",
    steps: 3,
    status: "Two visitors · One origin read",
  },
  {
    label: "Transport delivery lab",
    choice: "HTTP/3",
    steps: 3,
    status: "Independent script stream ready",
  },
  {
    label: "Compression delivery lab",
    choice: "Brotli",
    steps: 1,
    status: "Transfer-only estimate: 295 ms",
  },
  {
    label: "Bundle graph lab",
    choice: "Incorrect side-effect removal",
    steps: 1,
    status: "Smaller but broken build",
  },
  {
    label: "Resource priority lab",
    choice: "Current page first",
    steps: 1,
    status: "Main image delivered at 130 ms",
  },
  {
    label: "Media delivery lab",
    choice: "Phone · image and font optimized",
    steps: 1,
    status: "Image and font transfer: 110 KiB",
  },
  {
    label: "Asset release lab",
    choice: "Delete old chunks",
    steps: 2,
    status: "Old chunk request failed",
  },
  {
    label: "Delivery scale lab",
    choice: "Optimize assets and optional scripts",
    steps: 2,
    status: "Modeled public transfer cost: ₹512.00",
  },
];

async function advance(lab: Locator, count: number) {
  for (let step = 0; step < count; step++)
    await lab.getByRole("button", { name: "Next step", exact: true }).click();
}

async function runScenario(lab: Locator, scenario: (typeof scenarios)[number]) {
  await lab.getByRole("button", { name: scenario.choice, exact: true }).click();
  await advance(lab, scenario.steps);
  await expect(lab.getByRole("status")).toContainText(scenario.status);
}

async function controlsFit(lab: Locator) {
  const groups = lab.locator(".story-choice-grid:has(> button), .story-action-row");
  await expect(groups.first()).toBeVisible();
  for (const group of await groups.all()) {
    await group.scrollIntoViewIfNeeded();
    for (const button of await group.locator("button").all()) await expect(button).toBeVisible();
    const errors = await group.evaluate((element) => {
      const failures: string[] = [];
      const bounds = element.getBoundingClientRect();
      const buttons = Array.from(element.querySelectorAll("button"));
      const minHeight = matchMedia("(max-width: 767px), (any-pointer: coarse)").matches ? 44 : 36;
      if (!buttons.length) failures.push("Missing controls");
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
          failures.push(button.textContent + ": invalid bounds");
        for (const other of buttons.slice(index + 1)) {
          const second = other.getBoundingClientRect();
          const x = Math.min(rect.right, second.right) - Math.max(rect.left, second.left);
          const y = Math.min(rect.bottom, second.bottom) - Math.max(rect.top, second.top);
          if (x > 1 && y > 1) failures.push(button.textContent + ": overlap");
        }
      }
      return failures;
    });
    expect(errors).toEqual([]);
  }
  expect(
    (await lab.getByRole("button", { name: "Reset", exact: true }).boundingBox())!.width,
  ).toBeLessThanOrEqual(90);
  expect(await lab.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
    true,
  );
}

test("resource delivery workshops compare successes, failures and recovery", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(chapter);
  for (const scenario of scenarios) {
    const lab = page.getByRole("region", { name: scenario.label, exact: true });
    await runScenario(lab, scenario);
    await lab.getByRole("button", { name: "Previous step", exact: true }).click();
    await lab.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(lab.getByRole("button", { name: "Previous step", exact: true })).toBeDisabled();
  }
  const edge = page.getByRole("region", { name: "Edge delivery lab" });
  await edge.getByRole("button", { name: "Private task response" }).click();
  await advance(edge, 3);
  await expect(edge.getByRole("status")).toContainText("Private responses remain separate");

  const transport = page.getByRole("region", { name: "Transport delivery lab" });
  for (const name of ["HTTP/1.1", "HTTP/2"]) {
    await transport.getByRole("button", { name, exact: true }).click();
    await advance(transport, 3);
    await expect(transport.getByRole("status")).toContainText("Script still waiting");
    await advance(transport, 1);
    await expect(transport.getByRole("status")).toContainText("All resources ready");
  }
  const compression = page.getByRole("region", { name: "Compression delivery lab" });
  await compression.getByRole("button", { name: "Gzip", exact: true }).click();
  await advance(compression, 1);
  await expect(compression.getByRole("status")).toContainText("360 ms");
  await expect(compression.getByText("Compare modeled strategies", { exact: true })).toBeVisible();
  await advance(compression, 1);
  await expect(compression.getByRole("status")).toContainText("Original content recovered");

  const bundle = page.getByRole("region", { name: "Bundle graph lab" });
  await bundle.getByRole("button", { name: "Split editor route" }).click();
  await advance(bundle, 1);
  await expect(bundle.getByRole("status")).toContainText("70 KiB");
  await advance(bundle, 1);
  await expect(
    bundle.getByText("Feature assets transferred: 142 KiB", { exact: true }),
  ).toBeVisible();

  const priority = page.getByRole("region", { name: "Resource priority lab" });
  await priority.getByRole("button", { name: "Prefetch too early" }).click();
  await advance(priority, 1);
  await expect(priority.getByRole("status")).toContainText("210 ms");

  const media = page.getByRole("region", { name: "Media delivery lab" });
  await media.getByRole("button", { name: "Desktop · 2× density" }).click();
  await advance(media, 1);
  await expect(
    media.getByText("Selected file: 1600 image pixels · 220 KiB", { exact: true }),
  ).toBeVisible();

  const release = page.getByRole("region", { name: "Asset release lab" });
  await release.getByRole("button", { name: "Delete old chunks" }).click();
  await advance(release, 3);
  await expect(release.getByRole("status")).toContainText("Guarded reload recovered");
  await release.getByRole("button", { name: "Retain compatible chunks" }).click();
  await advance(release, 2);
  await expect(release.getByRole("status")).toContainText("Old tab remains compatible");
});

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("resource delivery controls fit at " + width + "px", async ({ page }, info) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);
    const edge = page.getByRole("region", { name: "Edge delivery lab" });
    await edge.getByRole("button", { name: "Next step", exact: true }).click();
    await page.keyboard.press("Shift+Tab");
    await expect(edge.getByRole("button", { name: "Reset", exact: true })).toBeFocused();
    await expect(edge.getByRole("button", { name: "Reset", exact: true })).toHaveCSS(
      "outline-style",
      "solid",
    );
    for (const scenario of scenarios) {
      const lab = page.getByRole("region", { name: scenario.label, exact: true });
      await runScenario(lab, scenario);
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
      await info.attach("delivery-waterfall-" + width, {
        body: await page
          .getByRole("region", { name: "Resource priority lab" })
          .screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test.describe("touchscreen resource delivery controls", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  for (const width of [320, 390]) {
    test("old-tab recovery works by touch at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(chapter);
      const lab = page.getByRole("region", { name: "Asset release lab" });
      await lab.getByRole("button", { name: "Retain compatible chunks" }).tap();
      const next = lab.getByRole("button", { name: "Next step", exact: true });
      await expect(next).toHaveCSS("min-height", "44px");
      await next.tap();
      await next.tap();
      await expect(lab.getByRole("status")).toContainText("Old tab remains compatible");
      await controlsFit(lab);
    });
  }
});
