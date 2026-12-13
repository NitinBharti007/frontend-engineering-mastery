import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const chapter =
  "/learn/system-design-architecture/authentication-authorization-security-and-privacy";
function choose(lab: Locator, name: string) {
  return lab.getByRole("button", { name, exact: true }).press("Enter");
}
async function status(lab: Locator, text: string) {
  await expect(lab.getByRole("status")).toContainText(text);
}

for (const width of [320, 360, 390, 768, 1280]) {
  test(
    "security workshops teach defensive choices and fit at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({
        reducedMotion: "reduce",
        colorScheme: width === 360 ? "dark" : "light",
      });
      await page.goto(chapter);
      const region = (name: string) => page.getByRole("region", { name, exact: true });
      const session = region("Session lifecycle lab");
      await choose(session, "Request task");
      await status(session, "401");
      await choose(session, "Confirm fictional sign-in");
      await choose(session, "Request task");
      await status(session, "200");
      await choose(session, "Expire session");
      await status(session, "Session: expired");
      await choose(session, "Renew using valid fixture");
      await status(session, "Session: active");
      await choose(session, "Sign out");
      await choose(session, "Renew using valid fixture");
      await status(session, "Session: revoked");

      const access = region("Access decision lab");
      await choose(access, "Edit");
      await status(access, "HTTP 403");
      await choose(access, "Editor");
      await status(access, "HTTP 200");
      await choose(access, "Beta task");
      await status(access, "outside its scope");
      await choose(access, "Alpha task");
      await choose(access, "Export");
      await status(access, "no export entitlement");
      await choose(access, "Export entitlement: off");
      await choose(access, "Export feature flag: on");
      await status(access, "HTTP 200");
      await expect(access).toContainText("Action hidden by rollout policy");

      const identity = region("Identity flow lab");
      await choose(identity, "Wrong callback state");
      await choose(identity, "Next step");
      await choose(identity, "Next step");
      await status(identity, "state mismatch");
      await expect(identity.getByRole("button", { name: "Next step" })).toBeDisabled();
      await choose(identity, "Wrong verifier");
      for (let i = 0; i < 4; i++) await choose(identity, "Next step");
      await status(identity, "verifier mismatch");
      await choose(identity, "Previous step");
      await status(identity, "wrong verifier");

      const cookie = region("Cookie boundary lab");
      await choose(cookie, "Cross-site POST");
      await status(cookie, "Cookie not attached");
      await choose(cookie, "Cross-site top-level GET");
      await status(cookie, "Cookie attached");
      await choose(cookie, "Strict");
      await status(cookie, "Cookie not attached");
      await choose(cookie, "None");
      await choose(cookie, "Secure: on");
      await status(cookie, "SameSite=None requires Secure.");

      const request = region("Request protection lab");
      await status(request, "HTTP 200");
      await choose(request, "Other origin");
      await status(request, "HTTP 403");
      await expect(request).toContainText("Response not readable");
      await choose(request, "Credentialed CORS allow: off");
      await expect(request).toContainText("Response readable");
      await status(request, "HTTP 403");

      const render = region("Safe rendering lab");
      const title = render.getByTestId("safe-task-title");
      await expect(title).toHaveText("<b>Release checklist</b>");
      await expect(title.locator("b")).toHaveCount(0);
      await choose(render, "Plain text");
      await expect(title).toHaveText("Release checklist");

      const protection = region("Browser protection lab");
      await choose(protection, "Changed asset");
      await status(protection, "mismatched resource");
      await choose(protection, "Relevant policy enabled: on");
      await status(protection, "No integrity metadata");
      await choose(protection, "Embedding");
      await choose(protection, "Relevant policy enabled: off");
      await status(protection, "Embedding blocked");

      const outbound = region("Outbound boundary lab");
      await choose(outbound, "Redirect outside approved list");
      await status(outbound, "Would deny");
      await choose(outbound, "Destination and redirect guard: on");
      await status(outbound, "Would permit");

      const privacy = region("Privacy payload lab");
      await status(privacy, "2 proposed fields");
      await choose(privacy, "Optional analytics consent: off");
      await status(privacy, "3 proposed fields");
      await choose(privacy, "Minimized payload: on");
      await status(privacy, "must be removed");
      await choose(privacy, "Reset");
      await status(privacy, "2 proposed fields");

      for (const lab of [
        session,
        access,
        identity,
        cookie,
        request,
        render,
        protection,
        outbound,
        privacy,
      ]) {
        await expect(lab).toBeVisible();
        const overflow = await lab.evaluate((element) => {
          const controls = Array.from(element.querySelectorAll("button"));
          const minimumHeight = matchMedia("(max-width: 767px), (any-pointer: coarse)").matches
            ? 44
            : 36;
          return (
            element.scrollWidth > element.clientWidth + 1 ||
            controls.some(
              (button) =>
                button.clientWidth > 0 &&
                (button.scrollWidth > button.clientWidth + 1 ||
                  button.getBoundingClientRect().width < 43.99 ||
                  button.getBoundingClientRect().height < minimumHeight - 0.01),
            )
          );
        });
        expect(overflow).toBe(false);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      if (width === 390) {
        const scan = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(
          scan.violations.map((item) => ({
            id: item.id,
            nodes: item.nodes.map((node) => node.target),
          })),
        ).toEqual([]);
      }
    },
  );
}

test("new chapter is discoverable and previous chapter navigation leads to it", async ({
  page,
}) => {
  await page.goto("/learn");
  const library = page.getByRole("region", { name: "Published chapters" });
  await library.getByRole("searchbox", { name: "Filter published chapters" }).fill("19.17");
  await library
    .getByRole("link", { name: /Authentication, Authorization, Security and Privacy/ })
    .click();
  await expect(page).toHaveURL(chapter);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Authentication, Authorization, Security and Privacy",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Previous chapter.*Internationalization and Localization/ }),
  ).toBeVisible();
});
