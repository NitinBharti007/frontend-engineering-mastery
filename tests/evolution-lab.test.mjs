import assert from "node:assert/strict";
import { test } from "node:test";
import {
  compatibility,
  migrationReady,
  releaseGate,
  riskRegister,
  weightedScore,
} from "../src/lib/evolution-lab.ts";
test("architecture scoring uses explicit weights", () => {
  assert.equal(
    weightedScore(
      { option: "modular", cost: 4, risk: 4, speed: 5 },
      { cost: 2, risk: 1, speed: 4 },
    ),
    32,
  );
});
test("migration requires all prerequisites", () => {
  assert.equal(
    migrationReady({ oldReaders: true, newReaders: true, backfilled: true, verified: true }),
    false,
  );
  assert.equal(
    migrationReady({ oldReaders: false, newReaders: true, backfilled: true, verified: true }),
    true,
  );
  assert.equal(compatibility(1, 1, 2), true);
  assert.equal(compatibility(3, 1, 2), false);
});
test("release gates return blockers", () => {
  assert.deepEqual(
    releaseGate({ tests: true, migrationSafe: false, rollbackReady: true, sloHealthy: true }),
    { ship: false, blockers: ["migrationSafe"] },
  );
  assert.equal(
    releaseGate({ tests: true, migrationSafe: true, rollbackReady: true, sloHealthy: true }).ship,
    true,
  );
});
test("risk mitigations reduce but do not erase risk", () => {
  assert.equal(riskRegister([{ likelihood: 4, impact: 5, mitigated: false }]), 20);
  assert.equal(riskRegister([{ likelihood: 4, impact: 5, mitigated: true }]), 10);
});
