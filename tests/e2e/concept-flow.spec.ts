import { expect, test } from "@playwright/test";

const chapters = [
  "introduction-to-frontend-system-design",
  "requirements-constraints-and-capacity-estimation",
  "application-architecture-boundaries-and-patterns",
  "state-ownership-and-client-data-flow",
  "data-modeling-normalization-and-contracts",
  "api-design-and-client-server-integration",
  "fetching-concurrency-and-resilience",
  "caching-and-invalidation",
  "mutations-and-consistency",
  "rendering-routing-and-navigation",
  "browser-rendering-and-performance",
  "resource-delivery-and-scaling",
  "large-datasets-and-virtualization",
  "ui-architecture-and-design-systems",
  "accessibility-and-inclusive-experiences",
  "internationalization-and-localization",
];

for (const slug of chapters) {
  test(`concept diagram is readable at narrow and wide widths: ${slug}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/learn/system-design-architecture/" + slug);
    const diagram = page.locator(".concept-flow");
    await expect(diagram).toHaveCount(1);
    await expect(diagram.locator("figcaption")).toBeVisible();
    await expect(diagram.locator("ol > li")).toHaveCount(4);
    await expect(diagram.locator(".concept-flow-takeaway")).toContainText("What to remember:");
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await diagram.scrollIntoViewIfNeeded();
      const fits = await diagram.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return (
          element.scrollWidth <= element.clientWidth + 1 &&
          Array.from(element.querySelectorAll(".concept-flow-node")).every((node) => {
            const rect = node.getBoundingClientRect();
            return (
              rect.left >= bounds.left - 1 &&
              rect.right <= bounds.right + 1 &&
              node.scrollWidth <= node.clientWidth + 1
            );
          })
        );
      });
      expect(fits, `Diagram overflows at ${width}px`).toBe(true);
    }
  });
}

test("cache workshop explains cache hits and conditional revalidation", async ({ page }) => {
  await page.goto("/learn/system-design-architecture/caching-and-invalidation");
  const lab = page.getByRole("region", { name: "HTTP cache lab", exact: true });
  const status = lab.getByRole("status");
  await expect(status).toContainText("There is no displayed response yet");
  await lab.getByRole("button", { name: "Open product", exact: true }).click();
  await expect(status).toContainText("No saved representation was available");
  await lab.getByRole("button", { name: "Open product", exact: true }).click();
  await expect(status).toContainText("no origin request or body transfer was needed");
  await lab.getByRole("button", { name: "Advance 30 seconds", exact: true }).click();
  await lab.getByRole("button", { name: "Open product", exact: true }).click();
  await expect(status).toContainText("the saved body was reused");
  await lab.getByRole("button", { name: "Change origin price", exact: true }).click();
  await expect(status).toContainText("The displayed price differs from the origin now");
  await lab.getByRole("button", { name: "Advance 30 seconds", exact: true }).click();
  await lab.getByRole("button", { name: "Open product", exact: true }).click();
  await expect(status).toContainText("The stored entity tag no longer matches the origin");
});
