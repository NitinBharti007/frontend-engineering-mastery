import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogEstimate } from "../src/lib/system-design-model.ts";
import { isLearningItem } from "../src/lib/progress-model.ts";

test("small local catalogue loads all public metadata once", () => {
  assert.deepEqual(catalogEstimate(200, "local"), {
    displayed: 20,
    transferred: 200,
    bytes: 100000,
    nextSearchRequests: 0,
  });
});

test("large server catalogue transfers one bounded page", () => {
  assert.deepEqual(catalogEstimate(100000, "server"), {
    displayed: 20,
    transferred: 20,
    bytes: 10000,
    nextSearchRequests: 1,
  });
  assert.equal(catalogEstimate(100000, "local").bytes, 50000000);
  assert.equal(catalogEstimate(5, "server").displayed, 5);
});

test("module 19 uses existing progress identifiers", () => {
  assert.equal(isLearningItem("c:19.01"), true);
  assert.equal(isLearningItem("a:quiz.19.01.requirements"), true);
});
