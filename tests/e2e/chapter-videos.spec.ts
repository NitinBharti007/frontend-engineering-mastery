import { expect, test } from "@playwright/test";

const base = "/learn/web-internet-fundamentals/";
const videos = [
  {
    slug: "understanding-the-internet-and-the-web",
    id: "x3c1ih2NJEg",
    title: "How does the INTERNET work? | ICT #2",
  },
  {
    slug: "urls-domains-and-dns",
    id: "mpQZVYPuDGU",
    title: "How a DNS Server (Domain Name System) works.",
  },
  {
    slug: "http-https-and-connection-lifecycle",
    id: "TlDBIDlCQVM",
    title: "HTTP vs HTTPS vs SSL vs TLS - How Secure Web Actually Works",
  },
];

for (const video of videos) {
  test("optional video loads only after opt-in: " + video.slug, async ({ page }) => {
    const requests: string[] = [];
    await page.route(
      /https:\/\/[^/]*(?:youtube(?:-nocookie)?\.com|ytimg\.com|googlevideo\.com|youtubei\.googleapis\.com)\//,
      async (route) => {
        requests.push(route.request().url());
        await route.fulfill({
          contentType: "text/html",
          body: '<!doctype html><html lang="en"><title>Player fixture</title><body>Player</body></html>',
        });
      },
    );
    await page.goto(base + video.slug);
    const lab = page.getByRole("region", { name: video.title, exact: true });
    await expect(lab.getByRole("button", { name: "Load video" })).toBeVisible();
    await expect(lab.locator("iframe")).toHaveCount(0);
    expect(requests).toEqual([]);
    const link = lab.getByRole("link", { name: /Watch on YouTube/ });
    await expect(link).toHaveAttribute("href", "https://www.youtube.com/watch?v=" + video.id);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");

    const load = lab.getByRole("button", { name: "Load video" });
    await load.focus();
    await load.press("Enter");
    const frame = lab.locator("iframe");
    await expect(frame).toHaveAttribute("title", video.title);
    await expect(frame).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    await expect(frame).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/" +
        video.id +
        "?autoplay=0&cc_load_policy=1&cc_lang_pref=en",
    );
    await expect.poll(() => requests.length).toBe(1);
    await expect(lab.getByRole("button", { name: "Unload video" })).toBeFocused();
    await lab.getByRole("button", { name: "Unload video" }).press("Enter");
    await expect(frame).toHaveCount(0);
    await expect(load).toBeFocused();
    await expect(link).toBeVisible();
  });
}

test("video placeholder stays readable on mobile and in dark mode", async ({ page }) => {
  await page.goto(base + videos[0].slug);
  await page.locator(".fem-appearance > summary").click();
  await page
    .getByRole("group", { name: "Choose appearance" })
    .getByRole("button", { name: "Dark", exact: true })
    .click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.setViewportSize({ width: 390, height: 844 });
  const lab = page.getByRole("region", { name: videos[0].title, exact: true });
  await expect(lab.getByText("Video not loaded", { exact: true })).toBeVisible();
  await expect(lab.getByRole("button", { name: "Load video" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
