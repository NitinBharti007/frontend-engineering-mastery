import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1440, 2560]) {
  test("coding lab discovery and scratchpad at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/playground");
    const main = page.getByRole("main");
    const nav = main.getByRole("navigation", { name: "Practice sections" });
    await expect(nav.getByRole("link")).toHaveCount(3);
    await nav.getByRole("link", { name: /Code playground/ }).click();
    const editor = main.getByRole("region", { name: "JavaScript experiment" });
    await expect(editor).toHaveCount(1);
    await editor.getByRole("textbox").fill("console.log(6 * 7);");
    await editor.getByRole("button", { name: "Run code" }).click();
    await expect(editor.locator(".core-console pre")).toHaveText("42");
    await editor.getByRole("textbox").fill("const =");
    await editor.getByRole("button", { name: "Run code" }).click();
    await expect(editor.locator(".core-console pre.error")).toBeVisible();
    await editor.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(editor.getByRole("textbox")).toHaveValue(/const numbers/);
    await nav.getByRole("link", { name: /Engineering labs/ }).click();
    const labs = main.getByRole("region", { name: "Engineering labs" });
    await expect(labs.locator(".doc-lab-links a")).toHaveCount(29);
    await expect(main.getByText("Return to sample lesson")).toHaveCount(0);
    await expect(main.getByRole("heading", { name: "What is a closure?" })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await labs.getByRole("link", { name: "JavaScript closures", exact: true }).click();
    await expect(page).toHaveURL(/\/playground\/closures$/);
    await expect(main.getByRole("heading", { name: "What is a closure?" })).toBeVisible();
    await main.getByRole("button", { name: "Call next()" }).click();
    await expect(main.locator(".core-count")).toHaveText("1");
    await main.getByRole("button", { name: "Mark closure practice complete" }).click();
    await page.reload();
    await expect(main.getByRole("button", { name: "Closure practice completed" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}

test("engineering lab opens the published experiment in context", async ({ page }) => {
  await page.goto("/playground#labs");
  const link = page.getByRole("link", { name: "TaskSpace API workshop", exact: true });
  const href = await link.getAttribute("href");
  expect(href).toContain(
    "/learn/system-design-architecture/api-design-and-client-server-integration#",
  );
  await link.click();
  await expect(page).toHaveURL(
    /\/api-design-and-client-server-integration#lab-taskspace-api-workshop$/,
  );
  await expect(
    page
      .locator("#lab-taskspace-api-workshop")
      .getByRole("region", { name: "TaskSpace API workshop" }),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: "TaskSpace API workshop" })).toBeVisible();
  expect(
    await page.evaluate(() =>
      Boolean(document.getElementById(decodeURIComponent(location.hash.slice(1)))),
    ),
  ).toBe(true);
});

test("every engineering lab link resolves to one rendered experiment", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/playground#labs");
  const hrefs = await page.locator(".doc-lab-links a").evaluateAll((links) =>
    links.map((link) => (link as HTMLAnchorElement).getAttribute("href")!),
  );
  expect(hrefs).toHaveLength(29);
  expect(new Set(hrefs).size).toBe(hrefs.length);
  const groups = Map.groupBy(hrefs, (href) => href.split("#")[0]);
  for (const [path, links] of groups) {
    await page.goto(path);
    for (const href of links) {
      const id = href.split("#")[1];
      const target = page.locator('[id="' + id + '"]');
      await expect(target).toHaveCount(1);
      await expect(target.locator(":scope > *").first()).toBeVisible();
    }
  }
});
