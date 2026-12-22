import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/ui-architecture-and-design-systems";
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

const names = [
  "Component contract lab",
  "Input ownership lab",
  "Headless disclosure lab",
  "Design token lab",
  "Container layout lab",
  "Reusable form lab",
  "Accessible reorder lab",
  "Design release lab",
];
async function click(lab: Locator, name: string) {
  await lab.getByRole("button", { name, exact: true }).click();
}
async function status(lab: Locator, value: string) {
  await expect(lab.getByRole("status")).toContainText(value);
}
test("component contracts, composition and actual input ownership", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: names[0] });
  await click(lab, "Save task (demo)");
  await status(lab, "Callback calls: 1");
  await click(lab, "Pending");
  await expect(lab.getByRole("button", { name: "Working…", exact: true })).toBeDisabled();
  await click(lab, "Disabled");
  await expect(lab.getByRole("button", { name: "Save task (demo)", exact: true })).toBeDisabled();
  await click(lab, "Ready");
  await click(lab, "Danger");
  await click(lab, "Delete task (demo)");
  await status(lab, "Callback calls: 2");
  await click(lab, "Two actions");
  await expect(lab.getByRole("button", { name: "Open details (demo)", exact: true })).toBeVisible();
  const inputs = page.getByRole("region", { name: names[1] });
  const controlled = inputs.getByLabel("Controlled title", { exact: true });
  const uncontrolled = inputs.getByLabel("Uncontrolled title", { exact: true });
  await controlled.fill("First");
  await uncontrolled.fill("Second");
  await click(inputs, "Parent update");
  await expect(controlled).toHaveValue("Updated by parent");
  await expect(uncontrolled).toHaveValue("Second");
  await click(inputs, "Read values");
  await status(inputs, "Read: Updated by parent / Second");
  await click(inputs, "Reset");
  await expect(uncontrolled).toHaveValue("Prepare release");
});
test("headless disclosure preserves independent semantic relationships and keyboard focus", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: names[2] });
  const details = lab.getByRole("button", { name: "Task details", exact: true });
  const help = lab.getByRole("button", { name: "Filter help", exact: true });
  expect(await details.getAttribute("aria-controls")).not.toBe(
    await help.getAttribute("aria-controls"),
  );
  await details.focus();
  await details.press("Enter");
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await expect(details).toBeFocused();
  await expect(help).toHaveAttribute("aria-expanded", "false");
  await help.focus();
  await help.press("Space");
  await status(lab, "Task details: open · Filter help: open");
  await status(lab, "2 of 2 panels are open");
  await help.press("Space");
  await expect(help).toHaveAttribute("aria-expanded", "false");
  await expect(lab.getByText("Choose Open tasks to hide completed tasks.")).toBeHidden();
});
test("tokens resolve actual colors and density without changing global theme", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: names[3] });
  const preview = lab.locator(".ds-workshop-preview");
  const root = await page.locator("html").getAttribute("class");
  await click(lab, "Indigo brand");
  await click(lab, "Dark preview");
  await click(lab, "Comfortable");
  await expect(preview).toHaveCSS("background-color", "rgb(17, 24, 39)");
  await expect(preview).toHaveCSS("gap", "16px");
  await expect(lab.getByRole("button", { name: "Save task", exact: true })).toHaveCSS(
    "background-color",
    "rgb(199, 210, 254)",
  );
  expect(await page.locator("html").getAttribute("class")).toBe(root);
  await status(lab, "Both meet");
});
test("form validates, associates errors, preserves draft and retries", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: names[5] });
  const title = lab.getByLabel("Task title (required)", { exact: true });
  const due = lab.getByLabel("Due date (required)", { exact: true });
  await click(lab, "Save task");
  await expect(title).toBeFocused();
  await expect(title).toHaveAttribute("aria-invalid", "true");
  await expect(due).toHaveAttribute("aria-invalid", "true");
  await expect(title).toHaveAccessibleDescription(/Enter a task title/);
  await title.fill("Release");
  await due.fill("2026-12-10");
  await click(lab, "Server rejects title");
  await click(lab, "Save task");
  await expect(title).toBeDisabled();
  await expect(lab.getByRole("button", { name: "Saving…", exact: true })).toBeDisabled();
  await click(lab, "Deliver response");
  await status(lab, "draft preserved");
  await expect(title).toHaveValue("Release");
  await expect(due).toHaveValue("2026-12-10");
  await expect(title).toHaveAccessibleDescription(/already exists/);
  await title.fill("New release");
  await click(lab, "Server accepts");
  await click(lab, "Save task");
  await click(lab, "Deliver response");
  await status(lab, "Task saved");
});
test("reordering and release review", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: names[6] });
  for (const task of ["Design task card", "Build task form", "Test keyboard flow"]) {
    for (const direction of ["up", "down"]) {
      const visibleLabel = "Move " + direction;
      const button = lab.getByRole("button", {
        name: visibleLabel + ": " + task,
        exact: true,
      });
      await expect(button).toHaveText(visibleLabel);
    }
  }
  const move = lab.getByRole("button", { name: "Move up: Build task form", exact: true });
  await move.focus();
  await move.press("Enter");
  await expect(lab.getByRole("listitem").first()).toContainText("Build task form");
  await expect(move).toHaveAttribute("aria-disabled", "true");
  await status(lab, "moved to position 1 of 3");
  await move.press("Enter");
  await expect(lab.getByRole("listitem").first()).toContainText("Build task form");
  const release = page.getByRole("region", { name: names[7] });
  await click(release, "Run contract checks");
  await status(release, "Contract checks passed");
  await click(release, "Spacing change");
  await click(release, "Run contract checks");
  await status(release, "Visual change");
  await click(release, "Breaking contract");
  await click(release, "Run contract checks");
  await status(release, "Breaking change");
});
for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("UI architecture workshops fit at " + width + "px", async ({ page }, info) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);
    const lab = page.getByRole("region", { name: names[4] });
    await click(lab, "640px");
    const container = lab.getByTestId("container-demo");
    const grid = lab.getByTestId("container-grid");
    const actual = await container.evaluate((el) => el.clientWidth);
    await expect
      .poll(() => grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length))
      .toBe(actual >= 420 ? 2 : 1);
    await click(lab, "280px");
    await expect.poll(() => container.evaluate((el) => el.clientWidth)).toBeLessThan(420);
    await expect
      .poll(() => grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length))
      .toBe(1);
    const tokens = page.getByRole("region", { name: names[3] });
    await click(tokens, "Dark preview");
    await click(tokens, "Comfortable");
    for (const name of names) await controlsFit(page.getByRole("region", { name }));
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
      await info.attach("design-token-preview", {
        body: await tokens.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}
test.describe("touchscreen UI architecture", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  for (const width of [320, 390]) {
    test("touch controls and local theme at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(chapter);
      const lab = page.getByRole("region", { name: names[3] });
      await lab.getByRole("button", { name: "Dark preview", exact: true }).tap();
      await expect(lab.locator(".ds-workshop-preview")).toHaveAttribute("data-theme", "dark");
      await expect(lab.getByRole("button", { name: "Save task", exact: true })).toHaveCSS(
        "min-height",
        "44px",
      );
      await lab.getByRole("button", { name: "Save task", exact: true }).tap();
      await status(lab, "Sample actions: 1");
      await controlsFit(lab);
    });
  }
});
