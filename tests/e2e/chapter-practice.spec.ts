import { expect, test } from "@playwright/test";
import { chapters, chapterHref } from "../../src/lib/curriculum";
import { engineeringLabs } from "../../src/lib/engineering-labs";

for (const width of [320, 390, 768, 1440, 2560]) {
  test("chapter-first learning navigation at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/playground");
    await expect(page).toHaveURL(/\/learn$/);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: "Learning library" })).toBeVisible();
    await expect(main.locator('a[href^="/playground"]')).toHaveCount(0);
    const mobile = width <= 850;
    if (mobile) await page.getByRole("button", { name: "Open navigation" }).click();
    const nav = page.getByRole("navigation", { name: "Workspace" });
    await expect(nav.getByRole("link")).toHaveCount(5);
    await expect(nav.getByRole("link", { name: "Learning handbook" })).toBeVisible();
    await expect(nav.locator('a[href^="/playground"]')).toHaveCount(0);
    if (mobile) await page.keyboard.press("Escape");
    await page.goto("/roadmap");
    await page.locator("#module-05").getByRole("link", { name: "Practice closures" }).click();
    await expect(page).toHaveURL(/\/playground\/closures$/);
    await expect(main.getByRole("heading", { name: "What is a closure?" })).toBeVisible();
    await main.getByRole("button", { name: "Call next()" }).click();
    await expect(main.locator(".core-count")).toHaveText("1");
    await main.getByRole("button", { name: "Mark closure practice complete" }).click();
    await expect(main.getByRole("button", { name: "Closure practice completed" })).toBeVisible();
    await page.reload();
    await expect(main.getByRole("button", { name: "Closure practice completed" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}

test("search no longer promotes the retired coding lab", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Search handbook/ }).click();
  const search = page.getByRole("dialog", { name: "Search handbook" });
  await search.getByRole("textbox").fill("Coding lab");
  await expect(search.getByRole("status")).toHaveText("0 results");
  await search.getByRole("textbox").fill("closures");
  await expect(search.getByRole("link", { name: /Advanced JavaScript/ })).toHaveAttribute(
    "href",
    "/roadmap#module-05",
  );
});

test("direct links still open the original experiment", async ({ page }) => {
  await page.goto(
    "/learn/system-design-architecture/api-design-and-client-server-integration#lab-taskspace-api-workshop",
  );
  const lab = page.locator("#lab-taskspace-api-workshop");
  await expect(lab).toHaveCount(1);
  await expect(lab.getByRole("region", { name: "TaskSpace API workshop" })).toBeVisible();
});

test("all published experiment anchors survive removal of the directory", async ({ page }) => {
  test.setTimeout(90_000);
  let count = 0;
  for (const chapter of chapters) {
    const labs = engineeringLabs[chapter.id];
    if (!labs) continue;
    await page.goto(chapterHref(chapter));
    for (const [anchor] of labs) {
      const target = page.locator('[id="' + anchor + '"]');
      await expect(target).toHaveCount(1);
      await expect(target.locator(":scope > *").first()).toBeVisible();
      count++;
    }
  }
  const registeredCount = Object.values(engineeringLabs).reduce(
    (total, labs) => total + labs.length,
    0,
  );
  expect(count).toBe(registeredCount);
});
