import assert from "node:assert/strict";
import { test } from "node:test";
import { searchTimeline } from "../src/lib/search-state-model.ts";

test("catalogue states distinguish loading, successful results, empty and failure", () => {
  for (const [scenario, expected] of [
    ["success", "success"],
    ["empty", "empty"],
    ["unavailable", "error"],
  ]) {
    const timeline = searchTimeline(scenario, true);
    assert.equal(timeline[0].phase, "idle");
    assert.equal(timeline[1].phase, "loading");
    assert.equal(timeline.at(-1).phase, expected);
    assert.equal(timeline.at(-1).query, "keyboard");
  }
});

test("late replies are ignored only when response protection is enabled", () => {
  const protectedTimeline = searchTimeline("out-of-order", true);
  const unprotectedTimeline = searchTimeline("out-of-order", false);
  assert.equal(protectedTimeline[3].resultQuery, "mouse");
  assert.equal(protectedTimeline.at(-1).resultQuery, "mouse");
  assert.equal(unprotectedTimeline.at(-1).query, "mouse");
  assert.equal(unprotectedTimeline.at(-1).resultQuery, "keyboard");
  assert.equal(unprotectedTimeline.at(-1).items[0].name, "Mechanical keyboard");
});

test("request timeline preserves pending, received and ignored history", () => {
  const timeline = searchTimeline("out-of-order", true);
  assert.deepEqual(
    timeline[2].requests.map((request) => request.status),
    ["pending", "pending"],
  );
  assert.deepEqual(
    timeline[3].requests.map((request) => request.status),
    ["pending", "received"],
  );
  assert.deepEqual(
    timeline[4].requests.map((request) => request.status),
    ["ignored", "received"],
  );
  const failed = searchTimeline("unavailable", true);
  assert.equal(failed.at(-1).requests[0].status, "failed");
});
