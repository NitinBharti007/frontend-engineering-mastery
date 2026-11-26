import { expect, test, type Page } from "@playwright/test";

const origin = "http://127.0.0.1:3921";
const fixture = "http://127.0.0.1:3922";
const accountA = "11111111-1111-4111-8111-111111111111";
const accountB = "22222222-2222-4222-8222-222222222222";

test.beforeEach(async ({ request }) => {
  // A failed attempt must not leave cloud completions or sessions for its retry.
  const reset = await request.post(fixture + "/__fixture/reset", {
    headers: { "x-fem-fixture": "reset" },
  });
  expect(reset.ok()).toBe(true);
  expect(await reset.json()).toEqual({ reset: true });
});

function sidebarStatus(page: Page) {
  return page.getByRole("complementary", { name: "Learning navigation" }).getByRole("status");
}

function accountStatus(page: Page) {
  return page
    .getByRole("main")
    .getByRole("region", { name: "Progress synchronization" })
    .getByRole("status");
}

async function login(page: Page, account: number) {
  await page.goto("/auth");
  await expect(sidebarStatus(page)).toHaveText("Guest · this device");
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
  await expect(sidebarStatus(page)).toHaveText("Synced to account");
  return page.locator("#module-" + id).getByRole("button");
}

function nextWrite(page: Page) {
  return page.waitForResponse(
    (res) =>
      new URL(res.url()).pathname === "/api/learning" && res.request().method() === "POST",
  );
}

test("account isolation, explicit import, cross-device sync and guest restoration", async ({
  page,
  browser,
}) => {
  await page.goto("/roadmap");
  await expect(sidebarStatus(page)).toHaveText("Guest · this device");
  const guestModule = page.locator("#module-01").getByRole("button");
  await guestModule.click();
  await expect(guestModule).toHaveAttribute("aria-pressed", "true");
  await login(page, 1);
  await expect(await module(page, "01")).toHaveAttribute("aria-pressed", "false");
  await page.goto("/account");
  const importButton = page.getByRole("button", { name: "Import guest progress" });
  await expect(importButton).toBeEnabled();
  page.once("dialog", (dialog) => dialog.accept());
  const importWrite = nextWrite(page);
  await importButton.click();
  const imported = await importWrite;
  expect(imported.ok()).toBe(true);
  expect(await imported.json()).toMatchObject({
    kind: "account",
    userId: accountA,
    snapshot: { items: ["m:1"] },
  });
  await expect(accountStatus(page)).toHaveText("Synced to account");
  await expect(await module(page, "01")).toHaveAttribute("aria-pressed", "true");
  const other = await browser.newContext({ baseURL: origin });
  try {
    const second = await other.newPage();
    await login(second, 1);
    await expect(await module(second, "01")).toHaveAttribute("aria-pressed", "true");
    const nextModule = await module(second, "02");
    const secondWrite = nextWrite(second);
    await nextModule.click();
    const saved = await secondWrite;
    expect(saved.ok()).toBe(true);
    expect(await saved.json()).toMatchObject({
      kind: "account",
      userId: accountA,
      snapshot: { items: ["m:1", "m:2"] },
    });
    await expect(sidebarStatus(second)).toHaveText("Synced to account");
    await expect(await module(page, "02")).toHaveAttribute("aria-pressed", "true");
    const wrongAccount = await page.request.post("/api/learning", {
      headers: { origin },
      data: {
        userId: accountB,
        patch: { id: "33333333-3333-4333-8333-333333333333", add: ["m:3"], remove: [] },
      },
    });
    expect(wrongAccount.status()).toBe(409);
    expect(await wrongAccount.json()).toEqual({ kind: "identity-changed" });
    await page.goto("/account");
    await expect(accountStatus(page)).toHaveText("Synced to account");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await login(page, 2);
    await expect(await module(page, "01")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#module-02").getByRole("button")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await page.goto("/account");
    await expect(accountStatus(page)).toHaveText("Synced to account");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await page.goto("/roadmap");
    await expect(sidebarStatus(page)).toHaveText("Guest · this device");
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
    headers: { origin },
    data: {},
  });
  expect(denied.status()).toBe(401);
});
