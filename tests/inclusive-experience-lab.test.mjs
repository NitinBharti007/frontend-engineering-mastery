import assert from "node:assert/strict";
import { test } from "node:test";
import {
  matchingTasks,
  moveActive,
  tabDestination,
  contrastAssessment,
  inviteErrors,
  transitionNotice,
  noticeText,
} from "../src/lib/inclusive-experience-lab.ts";
import { contrastRatio } from "../src/lib/ui-architecture-lab.ts";

test("task suggestions use case-insensitive trimmed substring matching and stable identities", () => {
  assert.deepEqual(
    matchingTasks(" BUILD ").map((item) => item.id),
    ["build"],
  );
  assert.deepEqual(
    matchingTasks("task").map((item) => item.id),
    ["design", "build"],
  );
  assert.deepEqual(matchingTasks("no-match"), []);
  assert.equal(matchingTasks("").length, 4);
});
test("active movement handles empty lists, initial state and wrapping", () => {
  assert.equal(moveActive(0, 0, 1), -1);
  assert.equal(moveActive(4, -1, 1), 0);
  assert.equal(moveActive(4, -1, -1), 3);
  assert.equal(moveActive(4, 3, 1), 0);
  assert.equal(moveActive(4, 0, -1), 3);
  assert.equal(moveActive(4, 99, 1), 0);
});
test("manual tabs calculate focus destinations without selecting content", () => {
  assert.equal(tabDestination(3, 0, "ArrowRight"), 1);
  assert.equal(tabDestination(3, 0, "ArrowLeft"), 2);
  assert.equal(tabDestination(3, 1, "Home"), 0);
  assert.equal(tabDestination(3, 1, "End"), 2);
  assert.equal(tabDestination(3, 1, "Enter"), null);
  assert.equal(tabDestination(3, 1, "Tab"), null);
  assert.equal(tabDestination(0, 0, "Home"), null);
});
test("contrast assessment uses unrounded ratios and the relevant threshold", () => {
  const weak = contrastAssessment("weak", false, contrastRatio);
  assert.ok(weak.ratio < 3);
  assert.equal(weak.threshold, 4.5);
  assert.equal(weak.passes, false);
  assert.equal(contrastAssessment("weak", true, contrastRatio).passes, false);
  for (const fixture of ["light", "dark"]) {
    assert.ok(contrastAssessment(fixture, false, contrastRatio).ratio >= 4.5);
    assert.equal(contrastAssessment(fixture, true, contrastRatio).threshold, 3);
  }
  assert.equal(contrastAssessment("light", false, () => 4.499).passes, false);
});
test("invitation validation returns field-specific errors for a fictional draft", () => {
  assert.deepEqual(inviteErrors({ email: " ", role: "" }), {
    email: "Enter an email address.",
    role: "Choose a workspace role.",
  });
  assert.equal(inviteErrors({ email: "learner", role: "viewer" }).role, undefined);
  assert.ok(inviteErrors({ email: "learner", role: "viewer" }).email);
  assert.ok(inviteErrors({ email: "learner@example.com", role: "unknown" }).role);
  assert.deepEqual(inviteErrors({ email: "learner@example.com", role: "editor" }), {});
});
test("notice transitions reject responses without pending work", () => {
  assert.equal(transitionNotice("idle", "accept"), "idle");
  assert.equal(transitionNotice("idle", "fail"), "idle");
  assert.equal(transitionNotice("idle", "start"), "pending");
  assert.equal(transitionNotice("pending", "start"), "pending");
  assert.equal(transitionNotice("pending", "fail"), "failed");
  assert.equal(transitionNotice("failed", "start"), "pending");
  assert.equal(transitionNotice("pending", "accept"), "saved");
  assert.equal(transitionNotice("saved", "fail"), "saved");
  assert.equal(transitionNotice("saved", "reset"), "idle");
  assert.equal(noticeText.saved, "Draft saved.");
});
