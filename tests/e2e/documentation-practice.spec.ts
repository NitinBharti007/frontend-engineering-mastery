import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 1440]) {
  test(
    "published JavaScript practice remains usable at " + width + "px",
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
      await page.goto("/learn/web-internet-fundamentals/urls-domains-and-dns");
      const editor = page.getByRole("region", { name: "JavaScript experiment" });
      const input = editor.getByRole("textbox");
      await expect(input).toHaveValue(/new URL/);
      await input.fill("console.log(6 * 7);");
      await editor.getByRole("button", { name: "Run code" }).click();
      await expect(editor.locator(".core-console pre")).toHaveText("42");
      await input.fill("const =");
      await editor.getByRole("button", { name: "Run code" }).click();
      await expect(editor.locator(".core-console pre.error")).toBeVisible();
      await editor.getByRole("button", { name: "Reset", exact: true }).click();
      await expect(input).toHaveValue(/shop\.example\.com/);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      await page.locator(".fem-appearance > summary").click();
      await page
        .getByRole("group", { name: "Choose appearance" })
        .getByRole("button", { name: "Dark", exact: true })
        .click();
      await expect(page.locator("html")).toHaveClass(/dark/);
      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
      ).toEqual([]);
      await info.attach("chapter-editor-dark-" + width, {
        body: await editor.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    },
  );

  test("interview filters and saved review state at " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/interviews");
    if (width === 320) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      const drawer = page.getByRole("dialog", { name: "Navigation" });
      await expect(drawer.getByRole("status")).toHaveText("Guest · this device");
      await page.keyboard.press("Escape");
      await expect(drawer).not.toBeVisible();
    } else {
      await expect(page.getByText("Guest · this device").first()).toBeVisible();
    }
    const list = page.getByRole("region", { name: "Interview questions" });
    const filters = list.getByRole("group", { name: "Filter interview questions" });
    await expect(list.locator(".doc-interview-question")).toHaveCount(6);
    await filters.getByRole("button", { name: "React", exact: true }).click();
    await expect(list.locator(".doc-interview-question")).toHaveCount(2);
    const question = list.locator(".doc-interview-question").first();
    const answer = question.locator("details");
    await expect(answer).toHaveJSProperty("open", false);
    await answer.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(answer).toHaveJSProperty("open", true);
    await expect(answer.locator("p")).toBeVisible();
    await question.getByRole("button", { name: /^Mark reviewed:/ }).click();
    await expect(
      question.getByRole("button", { name: /^Reviewed — undo review:/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(list.getByRole("status")).toHaveText("2 questions · 1/6 reviewed");
    await page.reload();
    await filters.getByRole("button", { name: "React", exact: true }).click();
    await expect(
      question.getByRole("button", { name: /^Reviewed — undo review:/ }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await page.locator(".fem-appearance > summary").click();
    await page
      .getByRole("group", { name: "Choose appearance" })
      .getByRole("button", { name: "Dark", exact: true })
      .click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
    ).toEqual([]);
    await info.attach("interviews-dark-" + width, {
      body: await page.screenshot({ fullPage: true, animations: "disabled" }),
      contentType: "image/png",
    });
    await question.getByRole("button", { name: /^Reviewed — undo review:/ }).click();
    await expect(list.getByRole("status")).toHaveText("2 questions · 0/6 reviewed");
  });
}
