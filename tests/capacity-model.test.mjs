import assert from "node:assert/strict";
import { test } from "node:test";
import {
  capacityEstimate,
  latencySamples,
  latencySummary,
  nearestRank,
} from "../src/lib/capacity-model.ts";

const baseline = {
  users: 100000,
  searches: 6,
  peakFactor: 5,
  payloadKB: 20,
  cacheHitPercent: 60,
  meanOriginMs: 400,
};

test("traffic estimates separate daily, peak, origin and client payload", () => {
  const result = capacityEstimate(baseline);
  assert.equal(result.daily, 600000);
  assert.equal(result.average.toFixed(2), "6.94");
  assert.equal(result.peak.toFixed(2), "34.72");
  assert.equal(result.originPeak.toFixed(2), "13.89");
  assert.equal(result.clientGB, 12);
  assert.equal(result.originGB.toFixed(2), "4.80");
  assert.equal(result.peakMbps.toFixed(2), "5.56");
  assert.equal(result.inflight.toFixed(2), "5.56");
});

test("shared cache changes origin load without changing client payload", () => {
  const noCache = capacityEstimate({ ...baseline, cacheHitPercent: 0 });
  const allCached = capacityEstimate({ ...baseline, cacheHitPercent: 100 });
  assert.equal(noCache.originPeak, noCache.peak);
  assert.equal(allCached.originPeak, 0);
  assert.equal(allCached.inflight, 0);
  assert.equal(allCached.originGB, 0);
  assert.equal(noCache.clientGB, allCached.clientGB);
});

test("equal means can hide different tail latencies", () => {
  assert.deepEqual(latencySummary(latencySamples.uneven, 1000), {
    mean: 340,
    p50: 100,
    p95: 1000,
    p99: 4000,
    within: 95,
  });
  assert.deepEqual(latencySummary(latencySamples.steady, 1000), {
    mean: 340,
    p50: 340,
    p95: 340,
    p99: 340,
    within: 100,
  });
});

test("nearest-rank percentile sorts without mutating samples", () => {
  const values = [8, 2, 4, 6];
  assert.equal(nearestRank(values, 50), 4);
  assert.equal(nearestRank(values, 100), 8);
  assert.deepEqual(values, [8, 2, 4, 6]);
  assert.throws(() => nearestRank([], 95), RangeError);
});
