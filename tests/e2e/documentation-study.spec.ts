import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { chapters, chaptersForModule } from "../../src/lib/curriculum";
import { modules } from "../../src/lib/navigation";

const systemDesignPublished = chaptersForModule(19).length;
const systemDesignPlanned = 38 - systemDesignPublished;

for (const width of [320, 768, 1440]) {
  test("compact roadmap and progress layout at " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/roadmap");
    const roadmap = page.locator(".doc-study-page");
    await expect(roadmap.getByRole("heading", { name: "Learning roadmap" })).toBeVisible();
    await expect(roadmap.locator(".doc-roadmap-phase")).toHaveCount(7);
    await expect(roadmap.locator(".doc-module-row")).toHaveCount(20);
    await expect(roadmap.locator(".doc-module-chapters a")).toHaveCount(chapters.length);
    await expect(roadmap.locator(".core-panel")).toHaveCount(0);
    await expect(roadmap.locator("#module-19")).toContainText(
      `${systemDesignPublished} of 38 chapters published`,
    );
    await expect(roadmap.locator("#module-19")).toContainText(`${systemDesignPlanned} planned`);
    await expect(roadmap.locator("#module-02")).toContainText("Planned");
    const track = roadmap.getByRole("group", { name: "Study track" });
    await track.getByRole("button", { name: /Standard/ }).click();
    await expect(roadmap.locator("#phase-7 .core-date")).toHaveText("4 weeks");
    await page.reload();
    await expect(track.getByRole("button", { name: /Standard/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const moduleRow = roadmap.locator("#module-01");
    await moduleRow.getByRole("button").click();
    await expect(moduleRow.getByRole("button")).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width !== 768) {
      await info.attach("roadmap-light-" + width, {
        body: await page.screenshot({ fullPage: true, animations: "disabled" }),
        contentType: "image/png",
      });
    }

    await page.goto("/dashboard");
    const progress = page.locator(".doc-study-page");
    await expect(
      progress.getByRole("heading", { name: `1 of ${modules.length} complete` }),
    ).toBeVisible();
    await expect(progress.getByText("Standard study plan · 28 weeks")).toBeVisible();
    await expect(
      progress.getByRole("progressbar", { name: "Curriculum modules complete" }),
    ).toHaveAttribute("aria-valuenow", "5");
    const practice = progress.getByRole("region", { name: "Practice progress" });
    await expect(practice.locator("dd").first()).toHaveText(`0/${chapters.length}`);
    await expect(progress.locator(".doc-completed-modules li")).toHaveCount(1);
    await expect(progress.locator(".core-progress-ring")).toHaveCount(0);
    await expect(progress.locator(".doc-progress-columns > .core-panel")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width !== 768) {
      await page.locator(".fem-appearance > summary").click();
      await page
        .getByRole("group", { name: "Choose appearance" })
        .getByRole("button", { name: "Dark", exact: true })
        .click();
      await expect(page.locator("html")).toHaveClass(/dark/);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        result.violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map((node) => node.target),
        })),
      ).toEqual([]);
      await info.attach("progress-dark-" + width, {
        body: await page.screenshot({ fullPage: true, animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test("reset requires confirmation and does not reset the study schedule", async ({ page }) => {
  await page.goto("/roadmap");
  await expect(page.getByText("Guest · this device").first()).toBeVisible();
  const tracks = page.getByRole("group", { name: "Study track" });
  await tracks.getByRole("button", { name: /Standard/ }).click();
  await page.locator("#module-01").getByRole("button").click();
  await page.goto("/dashboard");
  const reset = page.getByRole("button", { name: "Reset progress" });
  await expect(reset).toBeEnabled();
  page.once("dialog", (dialog) => dialog.dismiss());
  await reset.click();
  await expect(
    page.getByRole("heading", { name: `1 of ${modules.length} complete` }),
  ).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await reset.click();
  await expect(
    page.getByRole("heading", { name: `0 of ${modules.length} complete` }),
  ).toBeVisible();
  await expect(page.getByText("Standard study plan · 28 weeks")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: `0 of ${modules.length} complete` }),
  ).toBeVisible();
  await expect(page.getByText("Standard study plan · 28 weeks")).toBeVisible();
});
