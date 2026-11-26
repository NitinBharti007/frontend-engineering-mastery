import { expect, test, type Page } from "@playwright/test";

async function login(page: Page, account: number) {
  await page.goto("/auth");
  await page.getByLabel("Email address").fill("learner" + account + "@example.test");
  await page.getByLabel("Password", { exact: true }).fill("fixture-password-123");
  await page.locator("form").getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(
    page.getByText("learner" + account + "@example.test", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Import guest progress" })).toBeEnabled();
}
async function module(page: Page, id: string) {
  await page.goto("/roadmap");
  await expect(page.getByText("Synced to account").first()).toBeVisible();
  return page.locator("#module-" + id).getByRole("button");
}
test("account isolation, explicit import, cross-device sync and guest restoration", async ({
  page,
  browser,
}) => {
  await page.goto("/roadmap");
  await expect(page.getByText("Guest · this device").first()).toBeVisible();
  await page.locator("#module-01").getByRole("button").click();
  await login(page, 1);
  await expect(await module(page, "01")).toHaveAttribute("aria-pressed", "false");
  await page.goto("/account");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Import guest progress" }).click();
  await expect(page.getByText("Synced to account").last()).toBeVisible();
  await expect(await module(page, "01")).toHaveAttribute("aria-pressed", "true");
  const other = await browser.newContext({ baseURL: "http://127.0.0.1:3921" });
  try {
    const second = await other.newPage();
    await login(second, 1);
    await expect(await module(second, "01")).toHaveAttribute("aria-pressed", "true");
    await (await module(second, "02")).click();
    await expect(second.getByText("Synced to account").first()).toBeVisible();
    await expect(await module(page, "02")).toHaveAttribute("aria-pressed", "true");
    await page.goto("/account");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await login(page, 2);
    await expect(await module(page, "01")).toHaveAttribute("aria-pressed", "false");
    await page.goto("/account");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await page.goto("/roadmap");
    await expect(page.getByText("Guest · this device").first()).toBeVisible();
    await expect(page.locator("#module-01").getByRole("button")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("#module-02").getByRole("button")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  } finally {
    await other.close();
  }
});
test("guest and cross-origin mutations are rejected by the real API", async ({ request }) => {
  const guest = await request.get("/api/learning");
  expect(await guest.json()).toEqual({ kind: "guest" });
  expect(guest.headers()["cache-control"]).toContain("no-store");
  const cross = await request.post("/api/learning", {
    headers: { origin: "https://example.invalid" },
    data: {},
  });
  expect(cross.status()).toBe(403);
  const denied = await request.post("/api/learning", {
    headers: { origin: "http://127.0.0.1:3921" },
    data: {},
  });
  expect(denied.status()).toBe(401);
});
