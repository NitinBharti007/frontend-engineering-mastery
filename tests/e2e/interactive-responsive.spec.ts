import { expect, test, type Locator, type Page } from "@playwright/test";

const intro = "/learn/system-design-architecture/introduction-to-frontend-system-design";
const capacity =
  "/learn/system-design-architecture/requirements-constraints-and-capacity-estimation";
const web = "/learn/web-internet-fundamentals/";

/** Seek actual CSS keyframes so even a transient collision fails the test. */
async function expectClearTravel(lane: Locator, selector: string) {
  const frames = await lane.evaluate((element, messageSelector) => {
    const message = element.querySelector<HTMLElement>(messageSelector);
    if (!message) throw new Error("Missing moving message");
    const animation = message.getAnimations()[0];
    const duration = animation?.effect?.getComputedTiming().duration;
    const positions = animation && typeof duration === "number" ? [0, 0.25, 0.5, 0.75, 1] : [0];
    const result = [];
    if (animation) animation.pause();
    for (const fraction of positions) {
      if (animation && typeof duration === "number") animation.currentTime = duration * fraction;
      const bounds = element.getBoundingClientRect();
      const rect = message.getBoundingClientRect();
      const channel = element.classList.contains("story-parcel-lane")
        ? element.parentElement
        : element;
      const upper = channel?.previousElementSibling?.getBoundingClientRect();
      const lower = channel?.nextElementSibling?.getBoundingClientRect();
      result.push({
        fraction,
        inside:
          rect.top >= bounds.top - 1 &&
          rect.bottom <= bounds.bottom + 1 &&
          rect.left >= bounds.left - 1 &&
          rect.right <= bounds.right + 1,
        textFits: message.scrollWidth <= message.clientWidth + 1,
        separate:
          (!upper || rect.top >= upper.bottom - 1) && (!lower || rect.bottom <= lower.top + 1),
        top: rect.top - bounds.top,
      });
    }
    if (animation) animation.finish();
    return result;
  }, selector);
  expect(frames.length).toBe(5);
  for (const frame of frames) {
    expect(frame.inside, "Message stays inside its lane at " + frame.fraction).toBe(true);
    expect(frame.textFits, "Full payload fits at " + frame.fraction).toBe(true);
    expect(frame.separate, "No collision at " + frame.fraction).toBe(true);
  }
  return frames;
}

async function expectReflow(lab: Locator) {
  const failures = await lab.evaluate((element) => {
    const checks = [
      ".web-flow",
      ".web-flow-stage",
      ".web-flow-endpoint",
      ".web-flow-detail",
      ".story-beat",
      ".story-dialogue",
      ".story-split",
      ".story-request",
      ".story-transfer-end",
      ".story-parcel-lane",
      ".story-choice-grid",
      ".story-progress",
      ".search-demo",
      ".story-product",
      ".capacity-controls",
      ".traffic-branch",
      ".latency-grid",
      ".learning-state-grid",
      ".fem-action",
    ].join(",");
    return [element, ...element.querySelectorAll<HTMLElement>(checks)]
      .filter((node) => node.getClientRects().length && node.clientWidth > 0)
      .filter((node) => node.scrollWidth > node.clientWidth + 1)
      .map((node) => ({ element: node.className, extra: node.scrollWidth - node.clientWidth }));
  });
  expect(failures).toEqual([]);
}

async function expectPageFits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
}

async function checkFlow(lab: Locator, nextLabel: string) {
  const next = lab.getByRole("button", { name: nextLabel, exact: true });
  const stage = lab.locator(".web-flow-stage");
  for (let step = 0; step < 12; step++) {
    const lane = stage.locator(".web-flow-channel");
    if (await lane.count()) {
      const frames = await expectClearTravel(lane, ".web-flow-message");
      if ((await stage.getAttribute("data-error")) !== "true") {
        const distance = frames.at(-1)!.top - frames[0].top;
        if ((await stage.getAttribute("data-direction")) === "up") {
          expect(distance).toBeLessThan(0);
        } else {
          expect(distance).toBeGreaterThan(0);
        }
      }
    }
    await expectReflow(lab);
    if (await next.isDisabled()) return;
    await next.click();
  }
  throw new Error("Flow did not reach the final message");
}

for (const width of [320, 360, 390, 768, 1280]) {
  test("system design motion and labs reflow at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(intro);
    const flow = page.getByRole("region", { name: "Catalogue architecture flow" });
    await checkFlow(flow, "Next message");
    await flow.getByRole("button", { name: "Service unavailable" }).click();
    await checkFlow(flow, "Next message");

    const requirements = page.getByRole("region", { name: "Requirements conversation" });
    await requirements.getByRole("button", { name: "What limits our design?" }).click();
    await expectReflow(requirements);

    const catalogue = page.getByRole("region", { name: "Catalogue strategy lab" });
    await catalogue.getByRole("button", { name: "100,000 products" }).click();
    await catalogue.getByRole("button", { name: "Load first page" }).click();
    const lane = catalogue.locator(".story-parcel-lane");
    await expectClearTravel(lane, ".story-parcel");
    await catalogue.getByRole("button", { name: "Apply new search" }).click();
    await expect(catalogue.locator(".story-parcel")).toHaveCSS("animation-name", "none");
    await catalogue.getByRole("button", { name: "Server filtering" }).click();
    await catalogue.getByRole("button", { name: "Load first page" }).click();
    await expectClearTravel(lane, ".story-parcel");
    await catalogue.getByRole("button", { name: "Apply new search" }).click();
    await expectClearTravel(lane, ".story-parcel");
    await expectReflow(catalogue);

    const search = page.getByRole("region", { name: "Search state lab" });
    const next = search.getByRole("button", { name: /^Next event/ });
    for (let step = 0; step < 3; step++) {
      await next.click();
      await expectReflow(search);
    }
    await search.getByRole("button", { name: "Show the keyboard" }).click();
    await expectReflow(search);
    await search.getByRole("button", { name: "Previous event" }).click();
    await search.getByRole("button", { name: "Keep the mouse" }).click();
    await expectReflow(search);
    await expectPageFits(page);

    await page.goto(capacity);
    const estimate = page.getByRole("region", { name: "Capacity estimate lab" });
    await estimate.getByRole("button", { name: "Sale rush" }).click();
    await estimate.getByRole("button", { name: "All searches cached" }).click();
    await estimate.getByText("Change the assumptions", { exact: true }).click();
    await estimate.getByText("See all eight estimates", { exact: true }).click();
    await estimate.getByText("Follow the maths step by step", { exact: true }).click();
    await expectReflow(estimate);

    const latency = page.getByRole("region", { name: "Latency distribution lab" });
    await latency.getByRole("button", { name: "Receive first result" }).click();
    await expectReflow(latency);
    await latency.getByRole("button", { name: "Receive remaining result" }).click();
    await latency.getByRole("button", { name: "p99", exact: true }).click();
    await expectReflow(latency);
    await expectPageFits(page);
  });
}

test("shared network animations fit narrow phones including interrupted delivery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(web + "understanding-the-internet-and-the-web");
  const packets = page.getByRole("region", { name: "Packet journey simulation" });
  await packets.getByRole("checkbox", { name: "Simulate packet loss" }).check();
  await checkFlow(packets, "Next hop");
  await checkFlow(page.getByRole("region", { name: "Browser request journey" }), "Next message");
  await expectPageFits(page);

  await page.goto(web + "urls-domains-and-dns");
  await checkFlow(
    page.getByRole("region", { name: "DNS resolution simulation" }),
    "Next lookup step",
  );
  await expectPageFits(page);

  await page.goto(web + "http-https-and-connection-lifecycle");
  const tcp = page.getByRole("region", { name: "TCP handshake simulation" });
  await tcp.getByRole("checkbox", { name: "Interrupt the connection" }).check();
  await checkFlow(tcp, "Next message");
  const tls = page.getByRole("region", { name: "TLS handshake simulation" });
  await tls.getByRole("checkbox", { name: "Use a mismatched certificate" }).check();
  await checkFlow(tls, "Next message");
  await expectPageFits(page);
});
