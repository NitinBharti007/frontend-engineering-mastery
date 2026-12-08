import { expect, test, type Locator } from "@playwright/test";

const chapter =
  "/learn/system-design-architecture/application-architecture-boundaries-and-patterns";

async function fits(lab: Locator) {
  const overflow = await lab.evaluate((element) => {
    const nodes = element.querySelectorAll<HTMLElement>(
      ".architecture-impact-node, .architecture-import, .architecture-provider-node, .story-beat, .story-insight, .story-choice-grid, .fem-action",
    );
    return [element, ...nodes]
      .filter((node) => node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1)
      .map((node) => node.className);
  });
  expect(overflow).toEqual([]);
}

for (const width of [320, 360, 390, 768, 1280]) {
  test("architecture workshops stay usable at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(chapter);
    const impact = page.getByRole("region", { name: "Architecture impact lab" });
    await impact.getByRole("button", { name: "Change cart pricing" }).click();
    for (let step = 0; step < 5; step++) {
      await impact.getByRole("button", { name: "Trace next consumer" }).click();
      await fits(impact);
    }
    await expect(impact.getByRole("status")).toContainText("6 of 6 modules reached");
    await expect(impact.getByRole("status")).toContainText("Circular import path detected.");
    await impact.getByText("Inspect the actual import graph", { exact: true }).click();
    await fits(impact);
    await impact.getByRole("button", { name: "Clear boundaries" }).click();
    await impact.getByRole("button", { name: "Change cart pricing" }).click();
    for (let step = 0; step < 2; step++) {
      await impact.getByRole("button", { name: "Trace next consumer" }).click();
    }
    await expect(impact.getByRole("status")).toContainText("3 of 6 modules reached");
    await expect(impact.getByRole("status")).toContainText("Checkout summary imports Cart pricing");
    await expect(impact.getByRole("status")).toContainText("3 modules remain outside");
    await expect(impact.getByRole("status")).toContainText("No import cycle.");
    await fits(impact);

    const boundaries = page.getByRole("region", { name: "Boundary workshop" });
    await boundaries.getByRole("button", { name: "Data access", exact: true }).click();
    await expect(boundaries.getByRole("status")).toContainText("Try a different boundary");
    await boundaries.getByRole("button", { name: "Presentation", exact: true }).click();
    await expect(boundaries.getByRole("status")).toContainText("AddToCartButton.tsx");
    await boundaries.getByRole("button", { name: "Next task" }).click();
    await boundaries.getByRole("button", { name: "Feature logic", exact: true }).click();
    await expect(boundaries.getByRole("status")).toContainText("calculateTotal.ts");
    await fits(boundaries);

    const provider = page.getByRole("region", { name: "Product provider lab" });
    await provider.getByRole("button", { name: "Load product" }).click();
    await expect(provider.getByRole("status")).toContainText("Rs. 1299");
    await provider.getByRole("button", { name: "Different service format" }).click();
    await provider.getByRole("button", { name: "Load product" }).click();
    await expect(provider.getByRole("status")).toContainText("Rs. 799");
    await expect(provider.getByRole("status")).toContainText("mapped the service fields");
    await provider.getByRole("button", { name: "Invalid response" }).click();
    await provider.getByRole("button", { name: "Load product" }).click();
    await expect(provider.getByRole("status")).toContainText("Could not load a valid product");
    await expect(provider.getByRole("status")).toContainText("rejected an invalid representation");
    await provider.getByRole("button", { name: "Missing product" }).click();
    await provider.getByRole("button", { name: "Load product" }).click();
    await expect(provider.getByRole("status")).toContainText("Product not found");
    await expect(provider.getByRole("status")).toContainText("allowed empty result");
    await fits(provider);

    const solid = page.getByRole("region", { name: "SOLID workshop" });
    await solid.getByRole("button", { name: "Put pricing inside each product card" }).click();
    await expect(solid.getByRole("status")).toContainText("Two cards duplicate a price rule.");
    await solid.getByRole("button", { name: "Keep pricing in a focused function" }).click();
    await expect(solid.getByRole("status")).toContainText("Good design decision");
    await solid.getByRole("button", { name: "Next principle" }).click();
    await solid.getByRole("button", { name: "Accept a shipping-price function" }).click();
    await expect(solid.getByRole("status")).toContainText("Standard or express");
    await fits(solid);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}

test("architecture chapter retains reduced motion, keyboard controls and navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(
    "/learn/system-design-architecture/requirements-constraints-and-capacity-estimation",
  );
  await page
    .getByRole("navigation", { name: "Chapter navigation" })
    .getByRole("link", { name: /Application Architecture, Boundaries and Patterns/ })
    .click();
  await expect(page).toHaveURL(chapter);
  const lab = page.getByRole("region", { name: "Architecture impact lab" });
  const change = lab.getByRole("button", { name: "Change cart pricing" });
  await change.focus();
  await change.press("Enter");
  await expect(lab.getByRole("status")).toContainText("1 of 6 modules reached");
  await expect(lab.locator(".story-head")).toHaveCSS("animation-name", "none");
});
