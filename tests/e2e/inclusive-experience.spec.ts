import { expect, test, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/accessibility-and-inclusive-experiences";
async function controlsFit(lab: Locator) {
  const groups = lab.locator(".story-choice-grid:has(> button):visible, .story-action-row:visible");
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
  "Semantic name lab",
  "Keyboard tabs lab",
  "Modal focus lab",
  "Action menu lab",
  "Accessible combobox lab",
  "Live announcement lab",
  "Contrast inspection lab",
  "Reflow and motion lab",
  "Accessible error summary lab",
];
function workshop(page: Page, index: number) {
  return page.getByRole("region", { name: names[index], exact: true });
}
async function click(lab: Locator, name: string) {
  await lab.getByRole("button", { name, exact: true }).click();
}
async function scan(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((item) => ({
      id: item.id,
      nodes: item.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
}

test("native semantics, names, descriptions and equivalent images", async ({ page }) => {
  await page.goto(chapter);
  const lab = workshop(page, 0);
  const button = lab.getByRole("button", { name: "Open task: Release checklist", exact: true });
  await expect(button).toHaveText("Open task");
  await button.focus();
  await button.press("Enter");
  await expect(lab.getByText("Activations: 1.", { exact: false })).toBeVisible();
  await click(lab, "Described field");
  const input = lab.getByRole("textbox", { name: "Task title", exact: true });
  await expect(input).toHaveAccessibleDescription("Use a short, meaningful title.");
  await click(lab, "Meaningful image");
  await expect(
    lab.getByRole("img", { name: "Three tasks: two complete, one pending", exact: true }),
  ).toBeVisible();
});

test("manual activation tabs separate selection and focus and restore the selected tab stop", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 1);
  const overview = lab.getByRole("tab", { name: "Overview" });
  const activity = lab.getByRole("tab", { name: "Activity" });
  const settings = lab.getByRole("tab", { name: "Settings" });
  await overview.focus();
  await overview.press("ArrowRight");
  await expect(activity).toBeFocused();
  await expect(overview).toHaveAttribute("aria-selected", "true");
  await expect(activity).toHaveAttribute("aria-selected", "false");
  await expect(
    lab.getByText("Focus moved without changing the visible panel.", { exact: false }),
  ).toBeVisible();
  await expect(activity).toHaveAttribute("tabindex", "0");
  await expect(lab.getByRole("tabpanel", { name: "Overview" })).toBeVisible();
  await activity.press("Enter");
  await expect(activity).toHaveAttribute("aria-selected", "true");
  await expect(lab.getByRole("tabpanel", { name: "Activity" })).toBeVisible();
  await activity.press("End");
  await expect(settings).toBeFocused();
  await settings.press("Tab");
  const panel = lab.getByRole("tabpanel", { name: "Activity" });
  await expect(panel).toBeFocused();
  await panel.press("Shift+Tab");
  await expect(activity).toBeFocused();
  await activity.press("Home");
  await overview.press("Space");
  await expect(overview).toHaveAttribute("aria-selected", "true");
});

test("native modal isolates background, handles dismissal and restores focus", async ({ page }) => {
  await page.goto(chapter);
  const lab = workshop(page, 2);
  const opener = lab.getByRole("button", { name: "Open confirmation", exact: true });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Archive task?", exact: true });
  const cancel = dialog.getByRole("button", { name: "Cancel", exact: true });
  const confirm = dialog.getByRole("button", { name: "Confirm", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleDescription(
    "This demonstration does not modify a real task.",
  );
  await expect(cancel).toBeFocused();
  await cancel.press("Tab");
  await expect(confirm).toBeFocused();
  await confirm.press("Shift+Tab");
  await expect(cancel).toBeFocused();
  await opener.evaluate((element) => (element as HTMLElement).focus());
  await expect(cancel).toBeFocused();
  await scan(page);
  await cancel.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await confirm.click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(lab.getByText("Confirmed locally · dialog closed", { exact: true })).toBeVisible();
});

test("action menu supports arrow keys, activation, Escape and Tab exit", async ({ page }) => {
  await page.goto(chapter);
  const lab = workshop(page, 3);
  const trigger = lab.getByRole("button", { name: "Task actions", exact: true });
  const menu = lab.getByRole("menu", { name: "Task actions", exact: true });
  const first = menu.getByRole("menuitem", { name: "Copy task name" });
  const last = menu.getByRole("menuitem", { name: "Open task details" });
  await trigger.focus();
  await trigger.press("Enter");
  await expect(first).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await first.press("End");
  await expect(last).toBeFocused();
  await last.press("Enter");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(lab.getByText("Selected: Open task details", { exact: true })).toBeVisible();
  await trigger.press("ArrowUp");
  await expect(last).toBeFocused();
  await last.press("Home");
  await expect(first).toBeFocused();
  await first.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(menu).toBeHidden();
  await trigger.press("ArrowDown");
  await expect(first).toBeFocused();
  await scan(page);
  await first.press("Tab");
  await expect(menu).toBeHidden();
  await expect(lab.getByRole("button", { name: "Reset", exact: true })).toBeFocused();
});

test("combobox retains input focus and never references an absent option", async ({ page }) => {
  await page.goto(chapter);
  const lab = workshop(page, 4);
  const input = lab.getByRole("combobox", { name: "Find task", exact: true });
  await input.fill("build");
  const option = lab.getByRole("option", { name: "Build task form", exact: true });
  await expect(option).toBeVisible();
  await input.press("ArrowDown");
  await expect(input).toBeFocused();
  const optionId = await option.getAttribute("id");
  expect(optionId).toBeTruthy();
  await expect(input).toHaveAttribute("aria-activedescendant", optionId!);
  await expect(option).toHaveAttribute("aria-selected", "true");
  await scan(page);
  await input.press("Enter");
  await expect(input).toHaveValue("Build task form");
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await expect(input).not.toHaveAttribute("aria-activedescendant");
  await input.fill("not-a-task");
  await expect(lab.getByRole("status")).toHaveText("No matching tasks.");
  await expect(input).not.toHaveAttribute("aria-activedescendant");
  await input.fill("task");
  await input.press("ArrowDown");
  await input.press("Escape");
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await expect(input).not.toHaveAttribute("aria-activedescendant");
  await input.fill("keyboard");
  await lab.getByRole("option", { name: "Test keyboard flow", exact: true }).click();
  await expect(input).toHaveValue("Test keyboard flow");
});

test("live status remains mounted while meaningful state changes and focus stays on controls", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 5);
  const status = lab.getByRole("status");
  await expect(status).toHaveText("Ready to save.");
  const element = await status.elementHandle();
  expect(element).not.toBeNull();
  await click(lab, "Start save");
  await expect(status).toHaveText("Saving draft.");
  await expect(lab.getByRole("button", { name: "Start save", exact: true })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  const failure = lab.getByRole("button", { name: "Deliver failure", exact: true });
  await failure.click();
  await expect(failure).toBeFocused();
  await expect(status).toHaveText("Could not save draft. Retry when ready.");
  await click(lab, "Retry save");
  await click(lab, "Deliver success");
  await expect(status).toHaveText("Draft saved.");
  expect(
    await element!.evaluate((node) => node.isConnected && node.textContent === "Draft saved."),
  ).toBe(true);
});

test("invalid invitation focuses the updated summary and preserves the draft", async ({ page }) => {
  await page.goto(chapter);
  const lab = workshop(page, 8);
  const email = lab.getByRole("textbox", { name: "Email address (required)", exact: true });
  const role = lab.getByRole("combobox", { name: "Workspace role (required)", exact: true });
  await click(lab, "Validate invitation");
  const summary = lab.getByRole("group", { name: "Correct the following fields", exact: true });
  await expect(summary).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(role).toHaveAccessibleDescription("Error: Choose a workspace role.");
  await expect(email).toHaveAccessibleDescription(/Error: Enter an email address\./);
  await scan(page);
  await click(lab, "Email: Enter an email address.");
  await expect(email).toBeFocused();
  await email.fill("learner@example.com");
  await click(lab, "Role: Choose a workspace role.");
  await expect(role).toBeFocused();
  await role.selectOption("viewer");
  await click(lab, "Validate invitation");
  await expect(lab.getByRole("status")).toHaveText(
    "Local validation passed. No invitation was sent.",
  );
  await expect(email).toHaveValue("learner@example.com");
  await expect(role).toHaveValue("viewer");
});

test("contrast calculation and motion preference have observable outcomes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(chapter);
  const contrast = workshop(page, 6);
  await expect(contrast.getByRole("status")).toContainText("Does not meet");
  await click(contrast, "Large text");
  await expect(
    contrast.getByText("Required ratio for this category: 3:1", { exact: true }),
  ).toBeVisible();
  await click(contrast, "Readable dark pair");
  await expect(contrast.getByRole("status")).toContainText("Meets");
  const motion = workshop(page, 7);
  await click(motion, "200% text");
  await expect(motion.locator(".inclusive-reflow")).toHaveCSS("font-size", "32px");
  await click(motion, "Mark complete");
  await expect(motion.locator(".inclusive-motion-result")).toContainText("Task complete");
  const icon = motion.locator(".inclusive-motion-result span");
  // The application-wide reduced-motion guard uses a near-zero duration.
  await expect(icon).toHaveCSS("transition-property", "none");
  expect(
    await icon.evaluate((element) =>
      getComputedStyle(element)
        .transitionDuration.split(",")
        .every((value) => {
          const duration = Number.parseFloat(value);
          return (value.trim().endsWith("ms") ? duration : duration * 1000) <= 1;
        }),
    ),
  ).toBe(true);
});

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("inclusive workshops fit at " + width + "px", async ({ page }, info) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);
    const motion = workshop(page, 7);
    await click(motion, "640px");
    await click(motion, "200% text");
    await click(motion, "Mark complete");
    const reflow = motion.locator(".inclusive-reflow");
    expect(await reflow.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const combo = workshop(page, 4);
    const input = combo.getByRole("combobox");
    await input.fill("task");
    await input.press("ArrowDown");
    expect(
      await combo.getByRole("listbox").evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
    await input.press("Escape");
    for (const name of names) await controlsFit(page.getByRole("region", { name, exact: true }));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width === 360 || width === 1280) {
      await scan(page);
      await info.attach("reflow-" + width, {
        body: await motion.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test.describe("touchscreen inclusive workshops", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  for (const width of [320, 390]) {
    test("touch selection and modal dismissal at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(chapter);
      const combo = workshop(page, 4);
      const input = combo.getByRole("combobox");
      await input.fill("build");
      const option = combo.getByRole("option", { name: "Build task form", exact: true });
      await expect(option).toHaveCSS("min-height", "44px");
      await option.tap();
      await expect(input).toHaveValue("Build task form");
      const modal = workshop(page, 2);
      await modal.getByRole("button", { name: "Open confirmation", exact: true }).tap();
      const dialog = page.getByRole("dialog", { name: "Archive task?", exact: true });
      expect(
        await dialog.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return (
            box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight
          );
        }),
      ).toBe(true);
      await dialog.getByRole("button", { name: "Cancel", exact: true }).tap();
      await expect(dialog).toBeHidden();
      await controlsFit(modal);
    });
  }
});
