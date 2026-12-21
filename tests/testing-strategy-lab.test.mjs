import assert from "node:assert/strict";
import { test } from "node:test";
import {
  contractCheck,
  coverage,
  flakyOutcome,
  releaseGate,
} from "../src/lib/testing-strategy-lab.ts";
test("portfolio computes selected risks and cost", () => {
  assert.deepEqual(coverage(["price"]), { riskCount: 1, cost: 1, missing: ["retry", "checkout"] });
  assert.deepEqual(coverage(["price", "retry", "checkout"]), {
    riskCount: 3,
    cost: 12,
    missing: [],
  });
});
test("contract rejects wrong payload or status", () => {
  assert.equal(contractCheck({ status: 200, latency: 100, payload: "task:ready" }), true);
  assert.equal(contractCheck({ status: 200, latency: 100, payload: "other" }), false);
  assert.equal(contractCheck({ status: 503, latency: 100, payload: "task:ready" }), false);
});
test("flaky fixed wait fails while bounded condition wait passes", () => {
  assert.equal(flakyOutcome(1, false).passed, false);
  assert.equal(flakyOutcome(1, true).passed, true);
  assert.equal(flakyOutcome(2, false).passed, true);
});
test("release gate blocks any failed check", () => {
  const healthy = { critical: true, accessibility: true, performance: true, flaky: true };
  assert.equal(releaseGate(healthy).allowed, true);
  assert.deepEqual(releaseGate({ ...healthy, accessibility: false }).failures, ["accessibility"]);
});
