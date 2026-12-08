import { expect, test } from "@playwright/test";

const chapter = "/learn/system-design-architecture/data-modeling-normalization-and-contracts";

for (const width of [320, 360, 390, 768, 1280]) {
  test("data model experiments reflow at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(chapter);
    const lab = page.getByRole("region", { name: "Normalization lab" });
    const price = lab.getByRole("button", { name: "Change price to Rs. 999" });
    await price.click();
    await expect(lab.getByRole("status")).toContainText("The copies disagree");
    await expect(lab.getByRole("status")).toContainText(
      "snapshots still contain the original price",
    );
    await lab.getByRole("button", { name: "Shared entity by ID" }).click();
    await price.click();
    await expect(lab.getByRole("status")).toContainText("The views agree");
    await expect(lab.getByRole("status")).toContainText("Rs. 999 each");
    await expect(lab.getByRole("status")).toContainText("Every view resolves p-42");

    const contract = page.getByRole("region", { name: "Contract validation lab" });
    const validate = contract.getByRole("button", { name: "Validate response" });
    await contract.getByRole("button", { name: "Predict accepted" }).click();
    await validate.click();
    await expect(contract.getByRole("status")).toContainText("Prediction correct.");
    await expect(contract.getByRole("status")).toContainText("Accepted");
    await contract.getByRole("button", { name: "String price" }).click();
    await expect(contract.getByRole("button", { name: "Predict accepted" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await contract.getByRole("button", { name: "Predict accepted" }).click();
    await validate.click();
    await expect(contract.getByRole("status")).toContainText("Prediction did not match");
    await expect(contract.getByRole("status")).toContainText(
      "No product card: the input was rejected.",
    );
    await expect(contract.getByRole("status")).toContainText("Rejected");
    await contract.getByRole("button", { name: "Missing ID" }).click();
    await validate.click();
    await expect(contract.getByRole("status")).toContainText("Expected a nonempty product ID");
    await contract.getByRole("button", { name: "Extra field" }).click();
    await validate.click();
    await expect(contract.getByRole("status")).toContainText("Accepted");
    await expect(contract.getByRole("status")).toContainText(
      "The extra field was not passed to the card.",
    );

    for (const region of [lab, contract]) {
      expect(await region.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
