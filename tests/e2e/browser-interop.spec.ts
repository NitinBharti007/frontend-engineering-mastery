import { expect, test } from "@playwright/test";

test("embedded widget rejects forged origin and invalid resize at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(
    "/learn/system-design-architecture/browser-interoperability-and-embedded-experiences",
  );
  const lab = page.getByRole("region", {
    name: "Embedded widget security lab",
  });
  await expect(
    lab.getByRole("heading", { name: /Interactive lab/ }),
  ).toBeVisible();
  await lab.getByRole("button", { name: "Deliver simulated message" }).click();
  await expect(lab.getByRole("status")).toContainText("Accepted");
  await expect(lab.getByText("Approved frame height: 420px")).toBeVisible();

  await lab
    .getByLabel("Incoming message origin")
    .selectOption("https://attacker.example");
  await lab.getByRole("button", { name: "Deliver simulated message" }).click();
  await expect(lab.getByRole("status")).toContainText("Rejected");
  await expect(lab.getByText("Approved frame height: 420px")).toBeVisible();

  await lab
    .getByLabel("Incoming message origin")
    .selectOption("https://widgets.example");
  await lab.getByLabel("Requested height in pixels").fill("5000");
  await lab.getByRole("button", { name: "Deliver simulated message" }).click();
  await expect(lab.getByRole("status")).toContainText("Rejected");
  await expect(lab.getByText("Approved frame height: 420px")).toBeVisible();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
});
