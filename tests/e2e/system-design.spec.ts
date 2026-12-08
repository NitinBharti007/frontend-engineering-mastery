import { expect, test } from "@playwright/test";

const chapter = "/learn/system-design-architecture/introduction-to-frontend-system-design";

test("architecture flow handles normal and unavailable responses", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "Catalogue architecture flow" });
  const next = lab.getByRole("button", { name: "Next message" });
  const stage = lab.locator(".web-flow-stage");
  await expect(stage).toHaveAttribute("data-direction", "down");
  await next.click();
  await expect(lab.getByRole("status")).toContainText("data layer");
  await next.click();
  await expect(stage).toHaveAttribute("data-direction", "up");
  await next.click();
  await expect(lab.getByRole("status")).toContainText("200 OK");
  await expect(next).toBeDisabled();
  await lab.getByRole("button", { name: "Service unavailable" }).click();
  await next.click();
  await expect(lab.getByRole("status")).toContainText("503 Service Unavailable");
  await expect(stage).toHaveAttribute("data-error", "false");
  await expect(next).toBeDisabled();
});

test("catalogue strategy compares actual modeled transfers and resets", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "Catalogue strategy lab" });
  const load = lab.getByRole("button", { name: "Load first page" });
  const search = lab.getByRole("button", { name: "Apply new search" });
  await load.click();
  await expect(lab.getByRole("status")).toContainText("100 KB");
  await expect(lab.getByRole("status")).toContainText("downloaded the entire catalogue");
  await search.click();
  await expect(lab.getByRole("status")).toContainText("reuses the records already in memory");
  await expect(lab.getByRole("status")).toContainText("100 KB");
  await lab.getByRole("button", { name: "100,000 products" }).click();
  await load.click();
  await expect(lab.getByRole("status")).toContainText("50000 KB");
  await lab.getByRole("button", { name: "Server filtering" }).click();
  await load.click();
  await expect(lab.getByRole("status")).toContainText("10 KB");
  await expect(lab.getByRole("status")).toContainText("only one result page");
  await search.click();
  await expect(lab.getByRole("status")).toContainText("another page from the server");
  await expect(lab.getByRole("status")).toContainText("20 KB");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});

test("system design is discoverable without crossing unfinished module navigation", async ({
  page,
}) => {
  await page.goto("/learn");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Introduction to Frontend System Design/ })
    .click();
  await expect(page).toHaveURL(chapter);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Introduction to Frontend System Design",
  );
  const nav = page.getByRole("navigation", { name: "Chapter navigation" });
  await expect(nav.getByText("Beginning of the handbook")).toBeVisible();
  await nav
    .getByRole("link", { name: /Requirements, Constraints and Capacity Estimation/ })
    .click();
  await expect(page).toHaveURL(/requirements-constraints-and-capacity-estimation$/);
  await expect(
    nav.getByRole("link", { name: /Introduction to Frontend System Design/ }),
  ).toBeVisible();
});

test("shop preview distinguishes correct and stale search results", async ({ page }) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "Search state lab" });
  const status = lab.getByRole("status");
  const next = lab.getByRole("button", { name: "Next event" });
  for (let index = 0; index < 4; index++) await next.click();
  await expect(status).toContainText("Late response 1 ignored");
  await expect(status).toContainText("Wireless mouse");
  await expect(status).not.toContainText("Incorrect:");
  await lab.getByRole("button", { name: "Accept every response" }).click();
  for (let index = 0; index < 4; index++) await next.click();
  await expect(status).toContainText("Mechanical keyboard");
  await expect(status).toContainText("Incorrect:");
  await lab.getByRole("button", { name: "No results" }).click();
  await next.click();
  await next.click();
  await expect(status).toContainText("No matching products");
  await lab.getByRole("button", { name: "Service failure" }).click();
  await next.click();
  await next.click();
  await expect(status).toContainText("Your search is preserved");
});

test("requirements conversation connects shopper needs to engineering decisions", async ({
  page,
}) => {
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "Requirements conversation" });
  await expect(lab.getByRole("status")).toContainText("Functional requirements");
  await lab.getByRole("button", { name: "What makes the experience good?" }).click();
  await expect(lab.getByRole("status")).toContainText("Non-functional requirements");
  await lab.getByRole("button", { name: "What limits our design?" }).click();
  await expect(lab.getByRole("status")).toContainText("Constraints");
});

test("learner can choose the outcome of the late reply at narrow mobile width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(chapter);
  const lab = page.getByRole("region", { name: "Search state lab" });
  const next = lab.getByRole("button", { name: "Next event" });
  for (let index = 0; index < 3; index++) await next.click();
  await expect(lab.getByText("Waiting for reply", { exact: true })).toBeVisible();
  await lab.getByRole("button", { name: "Show the keyboard" }).click();
  await expect(lab.getByText("You reproduced the bug!")).toBeVisible();
  await expect(lab.getByRole("status")).toContainText("Incorrect:");
  await lab.getByRole("button", { name: "Previous event" }).click();
  await lab.getByRole("button", { name: "Keep the mouse" }).click();
  await expect(lab.getByText("You protected the latest search.")).toBeVisible();
  await expect(lab.getByText("Late reply ignored", { exact: true })).toBeVisible();
  expect(await lab.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
    true,
  );
});
