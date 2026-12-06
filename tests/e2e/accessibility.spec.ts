import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const route of ["/", "/roadmap", "/auth", "/dashboard", "/learn", "/interviews"]) {
  test("WCAG A/AA accessibility and responsive layout: " + route, async ({ page }, info) => {
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    await info.attach("axe-results", {
      body: JSON.stringify(results, null, 2),
      contentType: "application/json",
    });
    expect(
      results.violations.map(({ id, impact, nodes }) => ({
        id,
        impact,
        targets: nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
      })),
    ).toEqual([]);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    ).toBe(true);
  });
}
test("dark mode accessibility", async ({ page }, info) => {
  await page.goto("/");
  await page.locator(".fem-appearance > summary").click();
  await page
    .getByRole("group", { name: "Choose appearance" })
    .getByRole("button", { name: "Dark", exact: true })
    .click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  await info.attach("axe-dark", {
    body: JSON.stringify(result, null, 2),
    contentType: "application/json",
  });
  expect(
    result.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
    })),
  ).toEqual([]);
});

for (const route of [
  "/",
  "/roadmap",
  "/auth",
  "/dashboard",
  "/learn",
  "/interviews",
  "/playground/closures",
  "/learn/web-internet-fundamentals/understanding-the-internet-and-the-web",
  "/learn/web-internet-fundamentals/http-https-and-connection-lifecycle",
  "/learn/system-design-architecture/introduction-to-frontend-system-design",
  "/learn/system-design-architecture/requirements-constraints-and-capacity-estimation",
  "/learn/system-design-architecture/application-architecture-boundaries-and-patterns",
  "/learn/system-design-architecture/state-ownership-and-client-data-flow",
  "/learn/system-design-architecture/data-modeling-normalization-and-contracts",
  "/learn/system-design-architecture/api-design-and-client-server-integration",
  "/learn/system-design-architecture/fetching-concurrency-and-resilience",
  "/learn/system-design-architecture/caching-and-invalidation",
  "/learn/system-design-architecture/mutations-and-consistency",
  "/learn/system-design-architecture/rendering-routing-and-navigation",
  "/learn/system-design-architecture/browser-rendering-and-performance",
  "/learn/system-design-architecture/resource-delivery-and-scaling",
  "/learn/system-design-architecture/large-datasets-and-virtualization",
  "/learn/system-design-architecture/ui-architecture-and-design-systems",
  "/learn/system-design-architecture/accessibility-and-inclusive-experiences",
  "/learn/system-design-architecture/internationalization-and-localization",
]) {
  test("mobile WCAG scan: " + route, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    await info.attach("axe-mobile", {
      body: JSON.stringify(result, null, 2),
      contentType: "application/json",
    });
    expect(
      result.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
      })),
    ).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}

test("search dialog keyboard focus and accessibility after lazy loading", async ({
  page,
}, info) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: /^Search handbook/ });
  await trigger.focus();
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Search handbook" });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole("textbox");
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS("outline-style", "none");
  await input.fill("roadmap");
  await input.press("ArrowDown");
  await expect(dialog.getByRole("link").first()).toBeFocused();
  await expect(dialog.getByRole("link").first()).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("ArrowUp");
  await expect(input).toBeFocused();
  await input.fill("");
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  await info.attach("axe-search", {
    body: JSON.stringify(result, null, 2),
    contentType: "application/json",
  });
  expect(
    result.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
    })),
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("overview is free of continuous motion and respects reduced motion", async ({ page }) => {
  await page.goto("/");
  const overview = page.locator(".doc-overview");
  await expect(overview.getByRole("heading", { level: 1 })).toBeVisible();
  expect(
    await overview.evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .every((animation) => animation.effect?.getTiming().iterations !== Infinity),
    ),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const entrance = page.locator(".page-enter");
  await expect(entrance).toHaveCSS("animation-iteration-count", "1");
  expect(
    await entrance.evaluate((element) =>
      element
        .getAnimations()
        .every((animation) => Number(animation.effect?.getTiming().duration ?? 0) <= 1),
    ),
  ).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(
    "auto",
  );
});
