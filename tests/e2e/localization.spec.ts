import { expect, test, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const chapter = "/learn/system-design-architecture/internationalization-and-localization";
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
  "Locale negotiation lab",
  "Message catalog lab",
  "Plural rules lab",
  "Number formatting lab",
  "Time zone lab",
  "Direction and layout lab",
  "Locale search lab",
  "Language switch lab",
  "Localized delivery lab",
];
function workshop(page: Page, index: number) {
  return page.getByRole("region", { name: names[index], exact: true });
}
async function click(lab: Locator, name: string) {
  await lab.getByRole("button", { name, exact: true }).click();
}
async function status(lab: Locator, text: string) {
  await expect(lab.getByRole("status")).toContainText(text);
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

test("locale negotiation applies explicit precedence and rejects unsupported preferences", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 0);
  await status(lab, "German (Germany)");
  await status(lab, "Source: browser");
  await click(lab, "Saved Hindi");
  await status(lab, "Source: saved");
  await status(lab, "hi-IN");
  await click(lab, "German route");
  await status(lab, "Source: url");
  await click(lab, "Unsupported route");
  await status(lab, "hi-IN");
  await click(lab, "No preference");
  await click(lab, "UK English then Arabic");
  await status(lab, "Requested en-GB");
  await status(lab, "en-US");
  await click(lab, "No supported tag");
  await status(lab, "Source: default");
});

test("missing translations expose fallback language and interpolation stays literal", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 1);
  const output = lab.locator(".l10n-output");
  await expect(output).toHaveText("Share workspace");
  await expect(output).toHaveAttribute("lang", "en-US");
  await status(lab, "Missing translation");
  await status(lab, "The key is unchanged; only the message language falls back.");
  await click(lab, "German");
  await expect(output).toHaveText("Arbeitsbereich teilen");
  await expect(output).toHaveAttribute("lang", "de-DE");
  await click(lab, "Greeting");
  const input = lab.getByRole("textbox", { name: "Fictional name" });
  await input.fill("<em>Asha</em> $&");
  await expect(output).toHaveText("Willkommen, <em>Asha</em> $&!");
  await expect(output.locator("em")).toHaveCount(0);
  await click(lab, "Arabic");
  await expect(output).toHaveAttribute("lang", "ar-EG");
  await expect(output).toHaveAttribute("dir", "rtl");
  await scan(page);
});

test("browser plural categories and ordinal outputs are observable", async ({ page }) => {
  await page.goto(chapter);
  const lab = workshop(page, 2);
  await click(lab, "Arabic");
  await click(lab, "0");
  await status(lab, "zero");
  await click(lab, "2");
  await status(lab, "two");
  await click(lab, "3");
  await status(lab, "few");
  await click(lab, "11");
  await status(lab, "many");
  await click(lab, "English");
  await click(lab, "Rank");
  await click(lab, "21");
  await expect(lab.locator(".l10n-output")).toHaveText("21st");
  await click(lab, "22");
  await expect(lab.locator(".l10n-output")).toHaveText("22nd");
});

test("formatting varies representation while preserving the original numeric input", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 3);
  const outputs = lab.locator(".l10n-output");
  await expect(outputs.nth(0)).toHaveText("1,234,567.89");
  await click(lab, "English (India)");
  await expect(outputs.nth(0)).toHaveText("12,34,567.89");
  await click(lab, "German");
  await expect(outputs.nth(0)).toHaveText("1.234.567,89");
  await click(lab, "JPY");
  const formatted = await page.evaluate(() =>
    new Intl.NumberFormat("de-DE", { style: "currency", currency: "JPY" }).format(1234567.89),
  );
  await expect(outputs.nth(1)).toHaveText(formatted);
  await status(lab, "Same numeric input");
  await expect(lab.locator(".l10n-value").first().locator("code")).toHaveText("1234567.89");
});

test("absolute instant and named-zone clocks handle seasonal changes and repeated times", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 4);
  const iso = lab.locator(".l10n-value").first().locator("code");
  const selected = lab.locator(".l10n-clock").nth(1);
  await expect(selected).toHaveText("20:30");
  await click(lab, "New York");
  await expect(selected).toHaveText("10:00");
  await click(lab, "July instant");
  await expect(selected).toHaveText("11:00");
  await click(lab, "Before spring gap");
  await expect(selected).toHaveText("01:59");
  await click(lab, "After spring gap");
  await expect(selected).toHaveText("03:00");
  await click(lab, "First autumn 1:30");
  await expect(selected).toHaveText("01:30");
  await expect(iso).toHaveText("2026-11-01T05:30:00.000Z");
  await click(lab, "Second autumn 1:30");
  await expect(selected).toHaveText("01:30");
  await expect(iso).toHaveText("2026-11-01T06:30:00.000Z");
  await click(lab, "Hindi");
  await expect(iso).toHaveText("2026-11-01T06:30:00.000Z");
});

test("translated preview uses actual scoped direction and supports keyboard activation", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 5);
  const preview = lab.locator(".l10n-preview");
  await click(lab, "German");
  await expect(preview).toHaveAttribute("lang", "de-DE");
  await expect(preview).toHaveCSS("direction", "ltr");
  await click(lab, "Arabic");
  await expect(preview).toHaveAttribute("dir", "rtl");
  await expect(preview).toHaveCSS("direction", "rtl");
  await expect(page.locator("html")).not.toHaveAttribute("dir", "rtl");
  await expect(preview.locator("bdi")).toHaveAttribute("dir", "ltr");
  const save = preview.getByRole("button", { name: "حفظ المسودة", exact: true });
  await save.focus();
  await save.press("Enter");
  await expect(save).toBeFocused();
  await status(lab, "Draft saved locally.");
  await scan(page);
});

test("locale-aware whole-name search and sort apply matching policy and preserve canonical equivalence", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 6);
  const ids = lab.locator(".l10n-results code");
  // Wait for the streamed workshop and the committed locale-specific result order.
  await expect(ids).toHaveCount(9);
  await expect
    .poll(async () => {
      const english = await ids.allTextContents();
      return (
        english.includes("a") &&
        english.includes("c") &&
        english.indexOf("a") < english.indexOf("c")
      );
    })
    .toBe(true);
  await click(lab, "Swedish");
  await expect(lab.getByRole("button", { name: "Swedish", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(ids).toHaveCount(9);
  await expect
    .poll(async () => {
      const swedish = await ids.allTextContents();
      return (
        swedish.includes("a") &&
        swedish.includes("c") &&
        swedish.indexOf("a") > swedish.indexOf("c")
      );
    })
    .toBe(true);
  await click(lab, "English");
  const input = lab.getByRole("textbox", { name: "Find complete name" });
  await input.fill("cafe");
  await status(lab, "3 matching names");
  await click(lab, "Case and accents");
  await input.fill("Cafe");
  await status(lab, "1 matching name");
  await expect(ids).toHaveText(["i"]);
  await input.fill("Cafe\u0301");
  await expect(ids).toHaveText(["h"]);
  await click(lab, "Turkish");
  await click(lab, "Base letters");
  await input.fill("ipek");
  await expect(ids).toHaveText(["f"]);
  await input.fill("no-match");
  await status(lab, "0 matching names");
  await expect(lab.getByText("No exact name match.", { exact: false })).toBeVisible();
});

test("language switching protects latest intent and restores an available focus target", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 7);
  await click(lab, "Request German");
  await click(lab, "Request Arabic");
  await click(lab, "Deliver #2");
  await status(lab, "Applied ar-EG (#2)");
  const request = lab.getByRole("button", { name: "Request German", exact: true });
  await expect(request).toBeFocused();
  await click(lab, "Deliver #1");
  await status(lab, "Ignored stale response #1");
  await expect(lab.locator(".l10n-grid code")).toHaveText(["ar-EG", "ar-EG"]);
  await click(lab, "Request German");
  await click(lab, "Fail #3");
  await status(lab, "Kept ar-EG");
  await expect(lab.locator(".l10n-grid code")).toHaveText(["ar-EG", "ar-EG"]);
  await click(lab, "Reset");
  await expect(lab.locator(".l10n-grid code")).toHaveText(["en-US", "en-US"]);
});

test("localized delivery isolates versioned resource keys from locale route identity", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = workshop(page, 8);
  const values = lab.locator(".l10n-value code");
  await expect(values.nth(0)).toHaveText("/de-DE/tasks");
  await click(lab, "Load catalog");
  await status(lab, "Cache miss: de-DE workspace catalog v1");
  await click(lab, "Load catalog");
  await status(lab, "Cache hit: de-DE workspace catalog v1");
  await click(lab, "Arabic");
  await expect(values.nth(0)).toHaveText("/ar-EG/tasks");
  await click(lab, "Load catalog");
  await status(lab, "2 cached entries");
  await click(lab, "German");
  await click(lab, "Version 2");
  await expect(values.nth(0)).toHaveText("/de-DE/tasks");
  await click(lab, "Load catalog");
  await status(lab, "3 cached entries");
  await expect(values.nth(1)).toHaveText('["de-DE","workspace","v2"]');
  await click(lab, "Clear cache");
  await status(lab, "0 cached entries");
});

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("localization workshops fit at " + width + "px", async ({ page }, info) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);
    const layout = workshop(page, 5);
    await click(layout, "600px");
    await click(layout, "German");
    const preview = layout.locator(".l10n-preview");
    expect(await preview.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await click(layout, "Arabic");
    expect(await preview.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const switcher = workshop(page, 7);
    await click(switcher, "Request German");
    await click(switcher, "Request Arabic");
    const catalog = workshop(page, 1);
    await click(catalog, "Greeting");
    await catalog
      .getByRole("textbox", { name: "Fictional name" })
      .fill("LongFictionalNameWithoutSpaces".repeat(2));
    for (const name of names) await controlsFit(page.getByRole("region", { name, exact: true }));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width === 360 || width === 1280) {
      await scan(page);
      await info.attach("localized-layout-" + width, {
        body: await layout.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test.describe("touchscreen localization workshops", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  for (const width of [320, 390]) {
    test("translated actions and locale switching at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(chapter);
      const layout = workshop(page, 5);
      await layout.getByRole("button", { name: "Arabic", exact: true }).tap();
      const save = layout.getByRole("button", { name: "حفظ المسودة", exact: true });
      expect((await save.boundingBox())!.height).toBeGreaterThanOrEqual(43.99);
      await save.tap();
      await status(layout, "Draft saved locally");
      const switcher = workshop(page, 7);
      await switcher.getByRole("button", { name: "Request German", exact: true }).tap();
      await switcher.getByRole("button", { name: "Deliver #1", exact: true }).tap();
      await status(switcher, "Applied de-DE");
      await controlsFit(layout);
    });
  }
});
