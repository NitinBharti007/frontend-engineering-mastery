import { expect, test } from "@playwright/test";

const chapter = "/learn/system-design-architecture/api-design-and-client-server-integration";

for (const width of [320, 360, 390, 768, 1280]) {
  test("API labs support real outcomes and reflow at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(chapter);
    const exchange = page.getByRole("region", { name: "API exchange lab" });
    await exchange.getByRole("button", { name: "Missing task" }).click();
    for (let i = 0; i < 4; i++) {
      await exchange.getByRole("button", { name: "Next step" }).click();
    }
    await expect(exchange.getByRole("status")).toContainText("Task not found");
    await exchange.getByRole("button", { name: "Reset" }).click();

    const workspace = page.getByRole("region", { name: "TaskSpace API workshop" });
    await workspace.getByLabel("Operation").selectOption("POST /tasks/t-1/move");
    const send = workspace.getByRole("button", { name: "Send request" });
    await send.click();
    await expect(workspace.getByRole("status")).toContainText("HTTP 200");
    await expect(workspace.getByRole("status")).toContainText('"revision": 2');
    await send.click();
    await expect(workspace.getByRole("status")).toContainText("HTTP 409");
    await expect(workspace.getByRole("status")).toContainText("Read the latest task revision");
    await workspace.getByLabel("Simulated identity").selectOption("viewer");
    await send.click();
    await expect(workspace.getByRole("status")).toContainText("HTTP 403");
    await expect(workspace.getByRole("status")).toContainText(
      "Changing JSON will not grant permission",
    );
    await workspace.getByRole("button", { name: "Reset workshop" }).click();
    await workspace.getByLabel("Operation").selectOption("POST /tasks/t-1/move");
    await workspace.getByLabel("JSON request body").fill("{");
    await send.click();
    await expect(workspace.getByRole("status")).toContainText("HTTP 400");

    const contract = page.getByRole("region", { name: "API contract lab" });
    await contract.getByRole("button", { name: "Wrong revision type" }).click();
    await contract.getByRole("button", { name: "Validate task" }).click();
    await expect(contract.getByRole("status")).toContainText("Rejected");
    await expect(contract.getByRole("status")).toContainText("revision must be a number");

    const payload = page.getByRole("region", { name: "API payload lab" });
    await payload.getByRole("button", { name: "Too little data" }).click();
    await payload.getByRole("button", { name: "Load product card" }).click();
    await expect(payload.getByRole("status")).toContainText("2 response(s)");
    await expect(payload.getByRole("status")).toContainText("Extra request: 1");

    const integration = page.getByRole("region", { name: "API integration lab" });
    await integration.getByRole("button", { name: "Backend for Frontend" }).click();
    await integration.getByRole("button", { name: "Member service: available" }).click();
    await integration.getByRole("button", { name: "Load board" }).click();
    await expect(integration.getByRole("status")).toContainText("Member data unavailable");
    await expect(integration.getByRole("status")).toContainText("Browser · 1 request(s)");
    await expect(integration.getByRole("status")).toContainText("Keep the task list visible");

    for (const lab of [exchange, workspace, contract, payload, integration]) {
      expect(await lab.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
