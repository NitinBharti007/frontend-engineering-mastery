import { expect, test } from "@playwright/test";

const chapter = "/learn/system-design-architecture/state-ownership-and-client-data-flow";

for (const width of [320, 360, 390, 768, 1280]) {
  test("state labs stay consistent and responsive at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(chapter);
    const cart = page.getByRole("region", { name: "Cart ownership lab" });
    await cart.getByRole("button", { name: "Add keyboard" }).click();
    await expect(cart.getByRole("status")).toContainText("Bug: the views disagree.");
    await expect(cart.getByRole("status")).toContainText("Cart quantity = 1; badge quantity = 0.");
    await cart.getByRole("button", { name: "Shared owner" }).click();
    await cart.getByRole("button", { name: "Add keyboard" }).click();
    await cart.getByRole("button", { name: "Add keyboard" }).click();
    await expect(cart.getByRole("status")).toContainText("Cart badge: 2");
    await expect(cart.getByRole("status")).toContainText("Cart panel: 2 items");
    await expect(cart.getByRole("status")).toContainText("Estimated total: Rs. 2598");
    await expect(cart.getByRole("status")).toContainText("Both views derive their quantity");

    const homes = page.getByRole("region", { name: "State ownership workshop" });
    await homes.getByRole("button", { name: "Shared", exact: true }).click();
    await expect(homes.getByRole("status")).toContainText("You chose Shared.");
    await expect(homes.getByRole("status")).toContainText("is Local.");
    await homes.getByRole("button", { name: "Local", exact: true }).click();
    await homes.getByRole("button", { name: "Next scenario" }).click();
    await homes.getByRole("button", { name: "Shared", exact: true }).click();
    await expect(homes.getByRole("status")).toContainText("Good starting point");

    const machine = page.getByRole("region", { name: "Checkout state machine" });
    const submit = machine.getByRole("button", { name: "Submit event" });
    await submit.click();
    await submit.click();
    await expect(machine.getByRole("status")).toContainText("Accepted submissions: 1");
    await expect(machine.getByRole("status")).toContainText("Event ignored:");
    await machine.getByRole("button", { name: "Service fails" }).click();
    await expect(machine.getByRole("status")).toContainText("pending submission failed");
    await submit.click();
    await expect(machine.getByRole("status")).toContainText("exactly one new submission");
    await machine.getByRole("button", { name: "Service succeeds" }).click();
    await expect(machine.getByRole("status")).toContainText("Accepted submissions: 2");
    await submit.click();
    await expect(machine.getByRole("status")).toContainText("Accepted submissions: 2");

    for (const lab of [cart, homes, machine]) {
      expect(await lab.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
