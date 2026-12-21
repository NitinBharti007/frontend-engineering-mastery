import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assigned,
  bucket,
  experimentSummary,
  flagDecision,
  guardrail,
  rolloutImpact,
  variant,
} from "../src/lib/rollout-lab.ts";
test("stable percentage cohorts and boundaries", () => {
  const config = { enabled: true, percentage: 25, salt: 3 };
  assert.equal(bucket(7, 3), bucket(7, 3));
  assert.equal(
    rolloutImpact(
      Array.from({ length: 100 }, (_, i) => i),
      { ...config, percentage: 0 },
    ).eligible,
    0,
  );
  assert.equal(
    rolloutImpact(
      Array.from({ length: 100 }, (_, i) => i),
      { ...config, percentage: 100 },
    ).eligible,
    100,
  );
  assert.equal(assigned(7, { ...config, enabled: false }), false);
});
test("experiment reports descriptive difference", () => {
  const result = experimentSummary(
    { conversions: 20, visitors: 100 },
    { conversions: 30, visitors: 100 },
  );
  assert.equal(result.liftPoints, 10);
  assert.equal(variant(7, 5), variant(7, 5));
});
test("guardrails and kill switches fail safely", () => {
  assert.equal(
    guardrail({ errorRate: 7, latencyP95: 500, errorLimit: 5, latencyLimit: 1000 }).continueRollout,
    false,
  );
  assert.equal(
    guardrail({ errorRate: 1, latencyP95: 500, errorLimit: 5, latencyLimit: 1000 }).continueRollout,
    true,
  );
  assert.equal(
    flagDecision({ killSwitch: true, dependencyHealthy: true, percentage: 100, userId: 7 }),
    "old experience",
  );
  assert.equal(
    flagDecision({ killSwitch: false, dependencyHealthy: false, percentage: 100, userId: 7 }),
    "old experience",
  );
});
