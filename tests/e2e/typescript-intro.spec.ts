import { expect, test } from "@playwright/test";

const chapter = "/learn/typescript/introduction-to-typescript";

test("TypeScript chapter is discoverable in the library", async ({ page }) => {
  await page.goto("/learn");
  const library = page.getByRole("region", { name: "Published chapters" });
  await library.getByRole("searchbox").fill("09.01");
  await library.getByRole("link", { name: /Introduction to TypeScript/ }).click();
  await expect(page).toHaveURL(chapter);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Introduction to TypeScript");
});

for (const width of [320, 768, 1440]) {
  test("TypeScript experiments and keyboard controls at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
    await page.goto(chapter);
    const editor = page.getByRole("region", { name: "ShopHub checkout experiment" });
    await editor.getByRole("button", { name: "Run code" }).click();
    await expect(editor.locator(".core-console")).toContainText("50050");
    await expect(editor.locator(".core-console")).toContainText("string");
    await editor
      .getByRole("textbox")
      .fill("console.log(500 + 50); console.log(typeof (500 + 50));");
    await editor.getByRole("button", { name: "Run code" }).click();
    await expect(editor.locator(".core-console")).toContainText("550");
    await expect(editor.locator(".core-console")).toContainText("number");
    await editor.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(editor.getByRole("textbox")).toHaveValue(/deliveryFee = "50"/);
    const assignments = page.getByRole("region", { name: "Assignment compatibility simulation" });
    await assignments.getByRole("button", { name: /Assign text/ }).press("Enter");
    await expect(assignments.locator(".learning-state-grid")).toContainText("Type error");
    await assignments.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(assignments.locator(".learning-state-grid")).toContainText("Accepted");
    const compiler = page.getByRole("region", { name: "Compiler pipeline simulation" });
    await compiler.getByRole("button", { name: /Emit/ }).click();
    await expect(compiler.locator("pre")).toHaveText("let quantity = 2;");
    const erasure = page.getByRole("region", { name: "Type erasure simulation" });
    await erasure.getByRole("button", { name: /Runtime inspection/ }).click();
    await expect(erasure.locator(".learning-state-grid")).toContainText("number");
    await erasure.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(erasure.locator("pre")).toHaveText("const price: number = 500;");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
