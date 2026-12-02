import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createRenderingServer } from "../../examples/rendering/server.mjs";

const chapter = "/learn/system-design-architecture/rendering-routing-and-navigation";

async function advance(lab: Locator, count: number) {
  for (let step = 0; step < count; step++) {
    await lab.getByRole("button", { name: "Next step", exact: true }).click();
  }
}

async function controlsFit(lab: Locator) {
  await expect(lab).toBeVisible();
  for (const group of await lab
    .locator(".story-choice-grid:has(> button), .story-action-row")
    .all()) {
    await group.scrollIntoViewIfNeeded();
    const buttons = group.locator("button");
    for (const button of await buttons.all()) await expect(button).toBeVisible();
    const failures = await group.evaluate((element) => {
      const errors: string[] = [];
      const bounds = element.getBoundingClientRect();
      const buttons = Array.from(element.querySelectorAll("button"));
      const minHeight = matchMedia("(max-width: 767px), (any-pointer: coarse)").matches ? 44 : 36;
      if (!buttons.length) errors.push("Missing controls");
      for (const [index, button] of buttons.entries()) {
        const rect = button.getBoundingClientRect();
        const label = button.textContent?.trim() || "Button";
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
        ) {
          errors.push(label + ": invalid bounds or stretched control");
        }
        for (const other of buttons.slice(index + 1)) {
          const second = other.getBoundingClientRect();
          const x = Math.min(rect.right, second.right) - Math.max(rect.left, second.left);
          const y = Math.min(rect.bottom, second.bottom) - Math.max(rect.top, second.top);
          if (x > 1 && y > 1) errors.push(label + ": overlapping control");
        }
      }
      return errors;
    });
    expect(failures).toEqual([]);
  }
  const reset = lab.getByRole("button", { name: "Reset", exact: true });
  expect((await reset.boundingBox())!.width).toBeLessThanOrEqual(90);
  expect(await lab.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
    true,
  );
}

test("standalone loopback example serves readable HTML and attaches behavior to the existing document", async ({
  browser,
  page,
}) => {
  const server = createRenderingServer();
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  try {
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Missing local server address");
    const url = "http://127.0.0.1:" + address.port;
    const response = await page.request.get(url);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("Tasks completed: 2");
    expect((await page.request.get(url + "/unknown")).status()).toBe(404);
    expect((await page.request.post(url)).status()).toBe(405);

    const noScript = await browser.newContext({ javaScriptEnabled: false });
    try {
      const documentOnly = await noScript.newPage();
      await documentOnly.goto(url);
      await expect(documentOnly.getByText("Tasks completed: 2", { exact: true })).toBeVisible();
      await expect(documentOnly.getByRole("button", { name: "Complete one task" })).toBeDisabled();
    } finally {
      await noScript.close();
    }

    await page.goto(url);
    await expect(page.getByRole("status")).toContainText("Interactive");
    await page.getByRole("button", { name: "Complete one task" }).click();
    await expect(page.getByText("Tasks completed: 3", { exact: true })).toBeVisible();
    await page.goto(url + "/?mismatch=1");
    await expect(page.getByRole("status")).toContainText("Initial markup mismatch");
    await expect(page.getByRole("button", { name: "Complete one task" })).toBeDisabled();
  } finally {
    await page.goto("about:blank");
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

const scenarios = [
  {
    label: "Rendering strategy lab",
    choice: "Server-side rendering",
    steps: 2,
    status: "Product visible · Waiting for code",
  },
  {
    label: "Static regeneration lab",
    choice: "Regeneration fails",
    steps: 3,
    status: "Regeneration failed",
  },
  {
    label: "Component boundary lab",
    choice: "Interactive islands",
    steps: 2,
    status: "Quantity island ready",
  },
  {
    label: "Streaming dashboard lab",
    choice: "Stream · Members fail",
    steps: 3,
    status: "Tasks retained · Members failed",
  },
  {
    label: "Route loading lab",
    choice: "Details chunk fails",
    steps: 2,
    status: "Route boundary caught failure",
  },
];

async function exerciseHydration(lab: Locator) {
  await lab.getByRole("button", { name: "Different initial data" }).click();
  await lab.getByRole("button", { name: "Deliver HTML" }).click();
  await expect(lab.getByRole("button", { name: "Complete one task" })).toBeDisabled();
  await lab.getByRole("button", { name: "Attach behavior" }).click();
  await expect(lab.getByRole("status")).toContainText("Initial markup mismatch");
  await lab.getByRole("button", { name: "Matching initial data" }).click();
  await lab.getByRole("button", { name: "Deliver HTML" }).click();
  await lab.getByRole("button", { name: "Attach behavior" }).click();
  await lab.getByRole("button", { name: "Complete one task" }).click();
  await expect(lab.getByText("Tasks completed: 3", { exact: true })).toBeVisible();
}

async function exerciseNavigation(lab: Locator) {
  await lab.getByRole("button", { name: "Scroll list to 480px" }).click();
  await lab.getByRole("button", { name: "Open task", exact: true }).click();
  await lab.getByRole("button", { name: "Back", exact: true }).click();
  await expect(lab.getByRole("status")).toContainText("Position 480px");
  await lab.getByRole("button", { name: "Forward", exact: true }).click();
  await expect(lab.getByRole("status")).toContainText("Position 0px");
  await lab.getByRole("button", { name: "Open direct task URL" }).click();
  await expect(lab.getByRole("status")).toContainText("History entry 1 of 1");
  await expect(lab.getByRole("button", { name: "Back", exact: true })).toBeDisabled();
}

test("all rendering strategies and recovery paths produce their documented states", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.goto(chapter);
  const strategy = page.getByRole("region", { name: "Rendering strategy lab" });
  await advance(strategy, 4);
  await expect(strategy.getByRole("status")).toContainText("Product interactive");
  await strategy.getByRole("button", { name: "Static generation" }).click();
  await advance(strategy, 1);
  await expect(strategy.getByText("Keyboard · ₹1299", { exact: true })).toBeVisible();

  for (const scenario of scenarios) {
    const lab = page.getByRole("region", { name: scenario.label, exact: true });
    await lab.getByRole("button", { name: scenario.choice }).click();
    await advance(lab, scenario.steps);
    await expect(lab.getByRole("status")).toContainText(scenario.status);
    if (scenario.label === "Streaming dashboard lab" || scenario.label === "Route loading lab") {
      await advance(lab, 1);
      await expect(lab.getByRole("status")).toContainText(
        scenario.label === "Streaming dashboard lab" ? "Members recovered" : "Route recovered",
      );
    }
    await lab.getByRole("button", { name: "Previous step" }).click();
    await lab.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(lab.getByRole("button", { name: "Previous step" })).toBeDisabled();
  }

  const regeneration = page.getByRole("region", { name: "Static regeneration lab" });
  await regeneration.getByRole("button", { name: "Regenerate successfully" }).click();
  await advance(regeneration, 3);
  await expect(regeneration.getByRole("status")).toContainText("New snapshot available");

  await exerciseHydration(page.getByRole("region", { name: "Hydration lab" }));
  const history = page.getByRole("region", { name: "Navigation history lab" });
  await exerciseNavigation(history);
  await history.getByRole("button", { name: "Always reset to top" }).click();
  await history.getByRole("button", { name: "Scroll list to 480px" }).click();
  await history.getByRole("button", { name: "Open task", exact: true }).click();
  await history.getByRole("button", { name: "Back", exact: true }).click();
  await expect(history.getByRole("status")).toContainText("Position 0px");
  await history.getByRole("button", { name: "Push Done filter" }).click();
  await expect(history.getByRole("status")).toContainText("History entry 2 of 2");
  await history.getByRole("button", { name: "Replace with To-do" }).click();
  await expect(history.getByRole("status")).toContainText("History entry 2 of 2");
  await expect(page).toHaveURL(new RegExp(chapter + "$"));

  const experiment = page.getByRole("region", { name: "JavaScript experiment" });
  await experiment.getByRole("button", { name: "Run code" }).click();
  await expect(experiment.locator(".core-console pre")).toContainText("Mismatch");
  const editor = experiment.getByRole("textbox", { name: "Editable JavaScript example" });
  const code = await editor.inputValue();
  await editor.fill(code.replace("clientSnapshot = { count: 3 }", "clientSnapshot = { count: 2 }"));
  await experiment.getByRole("button", { name: "Run code" }).click();
  await expect(experiment.locator(".core-console pre")).toContainText("Match");
  await expect(experiment.locator(".core-console pre")).not.toContainText("Mismatch");
});

for (const width of [320, 360, 390, 480, 768, 1024, 1280, 1920, 2560]) {
  test("rendering workshop controls fit at " + width + "px", async ({ page }, info) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: width === 360 || width === 1024 ? "dark" : "light",
    });
    await page.goto(chapter);
    const strategy = page.getByRole("region", { name: "Rendering strategy lab" });
    await strategy.getByRole("button", { name: "Static generation" }).click();
    const reset = strategy.getByRole("button", { name: "Reset", exact: true });
    const next = strategy.getByRole("button", { name: "Next step", exact: true });
    await page.keyboard.press("Tab");
    await expect(reset).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(next).toBeFocused();
    await expect(next).toHaveCSS("outline-style", "solid");
    await next.press("Enter");
    await expect(strategy.getByRole("status")).toContainText("Product visible");
    await controlsFit(strategy);

    for (const scenario of scenarios.slice(1)) {
      const lab = page.getByRole("region", { name: scenario.label, exact: true });
      await lab.getByRole("button", { name: scenario.choice }).click();
      await advance(lab, scenario.steps);
      await expect(lab.getByRole("status")).toContainText(scenario.status);
      await controlsFit(lab);
    }
    const hydration = page.getByRole("region", { name: "Hydration lab" });
    await exerciseHydration(hydration);
    await controlsFit(hydration);
    const history = page.getByRole("region", { name: "Navigation history lab" });
    await exerciseNavigation(history);
    await controlsFit(history);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (width === 360 || width === 1280) {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(result.violations.map((item) => item.id)).toEqual([]);
      await info.attach("rendering-history-" + width, {
        body: await history.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    }
  });
}

test.describe("touchscreen rendering controls", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  for (const width of [320, 390]) {
    test("navigation restoration works by touch at " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(chapter);
      const lab = page.getByRole("region", { name: "Navigation history lab" });
      await lab.getByRole("button", { name: "Scroll list to 480px" }).tap();
      const open = lab.getByRole("button", { name: "Open task", exact: true });
      await expect(open).toHaveCSS("min-height", "44px");
      await open.tap();
      await lab.getByRole("button", { name: "Back", exact: true }).tap();
      await expect(lab.getByRole("status")).toContainText("Position 480px");
      await controlsFit(lab);
    });
  }
});
