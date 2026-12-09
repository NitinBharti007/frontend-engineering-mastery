import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const chapter = "/learn/system-design-architecture/large-datasets-and-virtualization";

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

const labs = [
  "Dataset filtering lab",
  "Cursor pagination lab",
  "Progressive feed lab",
  "Fixed virtual list lab",
  "Variable height lab",
  "Dataset worker lab",
  "Chart aggregation lab",
  "Dataset retention lab",
] as const;

async function click(lab: Locator, name: string) {
  await lab.getByRole("button", { name, exact: true }).click();
}
async function status(lab: Locator, value: string) {
  await expect(lab.getByRole("status")).toContainText(value);
}

async function measureAnchor(lab: Locator, preserve: boolean) {
  await click(lab, preserve ? "Preserve Task 4 anchor" : "Leave offset unchanged");
  await click(lab, "Run experiment");
  await status(lab, preserve ? "First visible row: Task 4" : "First visible row: Task 3");
  await status(lab, "120px → 160px · Delta: 40px");
  const viewport = lab.getByRole("region", { name: "Variable height viewport" });
  expect(await viewport.evaluate((el) => el.scrollTop)).toBe(preserve ? 160 : 120);
  expect(
    await lab
      .locator("[data-height-row]")
      .evaluateAll((rows) => rows.map((row) => (row as HTMLElement).offsetHeight)),
  ).toEqual([80, 40, 40, 40, 40, 40, 40, 40]);
}

test("large dataset workshops preserve query identity and continuation", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(chapter);
  const filter = page.getByRole("region", { name: labs[0] });
  await click(filter, "Open tasks");
  await status(filter, "Transferred records: 8");
  await click(filter, "Filter on server");
  await status(filter, "Transferred records: 3");
  await status(filter, "5 fewer records transferred");
  await expect(filter.getByRole("listitem")).toHaveCount(3);
  await expect(filter.getByRole("listitem").first()).toContainText("8 · Design search");
  await click(filter, "Done tasks");
  await expect(filter.getByRole("listitem").first()).toContainText("7 · Write docs");

  const pagination = page.getByRole("region", { name: labs[1] });
  await click(pagination, "Next step");
  await click(pagination, "Next step");
  await status(pagination, "Second page: 6, 5, 4");
  await status(pagination, "Duplicates: 6");
  await click(pagination, "Cursor pagination");
  await click(pagination, "Next step");
  await click(pagination, "Next step");
  await status(pagination, "Second page: 5, 4, 3");
  await status(pagination, "Duplicates: none");
  await click(pagination, "Offset pagination");
  await click(pagination, "Delete first task");
  await click(pagination, "Next step");
  await click(pagination, "Next step");
  await status(pagination, "Missing expected next-page tasks: 5");

  const feed = page.getByRole("region", { name: labs[2] });
  await click(feed, "Load more");
  await click(feed, "Load more");
  await status(feed, "Duplicate load prevented");
  await click(feed, "Deliver response");
  await status(feed, "3 unique tasks");
  await click(feed, "Load more");
  await click(feed, "Deliver response");
  await status(feed, "5 unique tasks");
  await click(feed, "Load more");
  await click(feed, "Fail request");
  await status(feed, "cursor unchanged");
  await expect(
    feed.getByText("Task 8 · Task 7 · Task 6 · Task 5 · Task 4", { exact: true }),
  ).toBeVisible();
  await click(feed, "Retry page");
  await click(feed, "Deliver response");
  await status(feed, "8 unique tasks");
  await click(feed, "Load more");
  await status(feed, "End of results");
  await click(feed, "Reset");
  await click(feed, "Load more");
  await click(feed, "Switch query");
  await click(feed, "Load more");
  await click(feed, "Deliver old response");
  await status(feed, "Ignored stale or duplicate response");
  await click(feed, "Deliver response");
  await status(feed, "3 unique tasks");
  await expect(feed.getByText("Task 8 · Task 6 · Task 4", { exact: true })).toBeVisible();

  const chart = page.getByRole("region", { name: labs[6] });
  await click(chart, "3 averages");
  await status(chart, "peak hidden");
  await click(chart, "3 ranges and averages");
  await status(chart, "peak preserved");
  await expect(chart.getByRole("listitem").first()).toContainText("max 30");
  const retention = page.getByRole("region", { name: labs[7] });
  await click(retention, "Load all 12 pages");
  await status(retention, "600 KiB");
  await click(retention, "Keep latest 150 records");
  await status(retention, "150 KiB");
  await status(retention, "450 KiB estimated payload avoided");
  await expect(
    retention.getByText("Retained task IDs: 451–600 · Evicted: 450", { exact: true }),
  ).toBeVisible();
});

test("real virtual list bounds mounted rows, supports native scrolling and handles the incomplete last page", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: labs[3] });
  const rows = lab.locator("[data-dataset-row]");
  const summary = lab.getByTestId("virtual-list-summary");
  const viewport = lab.getByRole("region", { name: "Task list viewport" });
  await expect(rows).toHaveCount(200);
  await click(lab, "Virtualize 200");
  await expect(rows).toHaveCount(8);
  expect(await viewport.evaluate((el) => el.scrollHeight)).toBe(8000);
  await click(lab, "Virtualize 10,000");
  expect(await viewport.evaluate((el) => el.scrollHeight)).toBe(400000);
  await expect(rows).toHaveCount(8);
  await viewport.evaluate((el) => {
    el.scrollTop = 4000;
  });
  await expect(summary).toContainText("Visible tasks: 101–106");
  await expect(summary).toContainText("9990 logical rows are not mounted");
  await expect(rows).toHaveCount(10);
  await expect(rows.first()).toHaveAttribute("aria-posinset", "99");
  await expect(rows.first()).toHaveAttribute("aria-setsize", "10000");
  await click(lab, "No overscan");
  await expect(rows).toHaveCount(6);
  await click(lab, "8 extra rows");
  await expect(rows).toHaveCount(22);
  await viewport.focus();
  await expect(viewport).toBeFocused();
  await viewport.press("PageDown");
  await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBeGreaterThan(4000);
  await expect(viewport).toBeFocused();
  await click(lab, "Paged 10,000");
  await expect(rows).toHaveCount(6);
  await click(lab, "Go to end");
  await expect(rows).toHaveCount(4);
  await expect(summary).toContainText("Visible tasks: 9997–10000");
  await expect(lab.getByRole("button", { name: "Next page", exact: true })).toBeDisabled();
  await click(lab, "Previous page");
  await expect(summary).toContainText("Visible tasks: 9991–9996");
  await expect(rows).toHaveCount(6);
  await click(lab, "Reset");
  await expect(rows).toHaveCount(200);
});

test("measured heights and scroll anchoring work with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: labs[4] });
  await measureAnchor(lab, false);
  await measureAnchor(lab, true);
  await click(lab, "Reset");
  await status(lab, "Ready to measure");
  expect(
    await lab
      .locator("[data-height-row]")
      .evaluateAll((rows) => rows.map((row) => (row as HTMLElement).offsetHeight)),
  ).toEqual(Array(8).fill(40));
});

test("real worker returns a bounded result and recovers from an unavailable script", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: labs[5] });
  await page.route("**/learning/dataset-worker.js", (route) => route.abort());
  await click(lab, "Run worker");
  await status(lab, "Worker unavailable");
  await page.unroute("**/learning/dataset-worker.js");
  const worker = page.waitForEvent("worker");
  await click(lab, "Run worker");
  await worker;
  await status(lab, "Matched records: 50,000");
  await status(lab, "First IDs: 99994, 99984, 99974");
  await click(lab, "Increment counter");
  await expect(lab.getByText("Independent counter: 1", { exact: true })).toBeVisible();
  await click(lab, "Reset");
  await status(lab, "Ready to run");
});

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("large dataset workshops fit at " + width + "px", async ({ page }, info) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);
    const virtual = page.getByRole("region", { name: labs[3] });
    await click(virtual, "Virtualize 10,000");
    await click(virtual, "Go to task 100");
    await expect(virtual.locator("[data-dataset-row]")).toHaveCount(10);
    await expect(virtual.getByTestId("virtual-list-summary")).toContainText(
      "Visible tasks: 100–105",
    );
    await measureAnchor(page.getByRole("region", { name: labs[4] }), true);
    await click(page.getByRole("region", { name: labs[6] }), "3 ranges and averages");
    for (const name of labs) await controlsFit(page.getByRole("region", { name }));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width === 360 || width === 1280) {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        result.violations.map((item) => ({
          id: item.id,
          nodes: item.nodes.map((node) => node.target),
        })),
      ).toEqual([]);
      await info.attach("virtual-list-" + width, {
        body: await virtual.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test.describe("touchscreen large dataset workshops", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  for (const width of [320, 390]) {
    test(
      "paged alternative and bounded window work by touch at " + width + "px",
      async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(chapter);
        const lab = page.getByRole("region", { name: labs[3] });
        await lab.getByRole("button", { name: "Paged 10,000", exact: true }).tap();
        const next = lab.getByRole("button", { name: "Next page", exact: true });
        await expect(next).toHaveCSS("min-height", "44px");
        await next.tap();
        await expect(lab.getByTestId("virtual-list-summary")).toContainText("Visible tasks: 7–12");
        await lab.getByRole("button", { name: "Virtualize 10,000", exact: true }).tap();
        await lab.getByRole("button", { name: "Go to task 100", exact: true }).tap();
        await expect(lab.locator("[data-dataset-row]")).toHaveCount(10);
        await controlsFit(lab);
      },
    );
  }
});
