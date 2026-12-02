import { expect, test } from "@playwright/test";
import { createRenderingServer } from "../../examples/rendering/server.mjs";

// Keep this test in native ESM so the standalone server retains import.meta.url.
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
