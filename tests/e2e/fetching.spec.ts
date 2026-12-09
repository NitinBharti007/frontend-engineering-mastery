import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const chapter = "/learn/system-design-architecture/fetching-concurrency-and-resilience";

for (const width of [320, 360, 390, 768, 1280]) {
  test(
    "fetching workshops preserve real outcomes and reflow at " + width + "px",
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({
        reducedMotion: "reduce",
        colorScheme: width === 360 ? "dark" : "light",
      });
      await page.goto(chapter);

      const schedule = page.getByRole("region", { name: "Request scheduling lab" });
      await expect(schedule.getByRole("status")).toContainText("1300 ms");
      await schedule.getByRole("button", { name: "All at once" }).click();
      await expect(schedule.getByRole("status")).toContainText("600 ms");
      await expect(schedule.getByRole("status")).toContainText("700 ms saved");
      await schedule.getByRole("button", { name: "At most two at once" }).click();
      await expect(schedule.getByRole("status")).toContainText("700 ms");

      const race = page.getByRole("region", { name: "Search race lab" });
      for (const policy of [
        "Apply every response",
        "Ignore stale responses",
        "Cancel old request + guard",
      ]) {
        await race.getByRole("button", { name: policy, exact: true }).click();
        const next = race.getByRole("button", { name: "Next step" });
        await next.focus();
        for (let i = 0; i < 4; i++) await next.press("Enter");
        await expect(race.getByRole("status")).toContainText(
          policy === "Apply every response" ? "Wrong result" : "Latest result preserved",
        );
        await expect(race).toContainText(
          policy === "Apply every response"
            ? "Result: Design task API"
            : "Result: Review data model",
        );
        await race.getByRole("button", { name: "Previous step" }).click();
        await expect(race).toContainText("Result: Review data model");
      }

      const rate = page.getByRole("region", { name: "Input rate lab" });
      await expect(rate.getByRole("status")).toContainText("5 requests from 5 inputs");
      await rate.getByRole("button", { name: "Debounce 250 ms" }).click();
      await expect(rate.getByRole("status")).toContainText("2 requests from 5 inputs");
      await expect(rate.getByRole("status")).toContainText("Requests avoided: 3");
      await expect(rate.getByText("900 ms", { exact: true })).toBeVisible();
      await rate.getByRole("button", { name: "Leading throttle 250 ms" }).click();
      await expect(rate.getByText("900 ms", { exact: true })).toHaveCount(0);

      const retry = page.getByRole("region", { name: "Retry policy lab" });
      await retry.getByRole("button", { name: "Next step" }).click();
      await retry.getByRole("button", { name: "Next step" }).click();
      await expect(retry.getByRole("status")).toContainText("Recovered");
      await expect(retry.getByRole("status")).toContainText("Attempts used: 3 of 3");
      await retry.getByRole("button", { name: "Uncertain write" }).click();
      await expect(retry.getByRole("status")).toContainText("Stop retrying");
      await expect(retry.getByRole("button", { name: "Next step" })).toBeDisabled();

      const board = page.getByRole("region", { name: "TaskSpace recovery lab" });
      await board.getByRole("button", { name: "Load board" }).click();
      await expect(board.getByRole("status")).toContainText("Partial success");
      await expect(board.getByText("Design task API · todo")).toBeVisible();
      await board.getByRole("button", { name: "Retry failed section" }).click();
      await expect(board.getByRole("status")).toContainText("3 total requests");
      await expect(board.getByText("Task list · 1 request(s)")).toBeVisible();
      await board.getByRole("button", { name: "Task service fails" }).click();
      await board.getByRole("button", { name: "Load board" }).click();
      await expect(board.getByRole("status")).toContainText("Critical failure");
      await board.getByRole("button", { name: "Retry failed section" }).click();
      await expect(board.getByRole("status")).toContainText("Board ready");

      for (const lab of [schedule, race, rate, retry, board]) {
        expect(await lab.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      if (width === 360) {
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(result.violations.map((item) => item.id)).toEqual([]);
        await info.attach("search-race-dark", {
          body: await race.screenshot({ animations: "disabled" }),
          contentType: "image/png",
        });
      }
    },
  );
}
