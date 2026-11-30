export type CapacityInputs = {
  users: number;
  searches: number;
  peakFactor: number;
  payloadKB: number;
  cacheHitPercent: number;
  meanOriginMs: number;
};

/** A stable-rate teaching estimate. Only response body bytes are included. */
export function capacityEstimate(input: CapacityInputs) {
  const daily = input.users * input.searches;
  const average = daily / 86400;
  const peak = average * input.peakFactor;
  const originFraction = 1 - input.cacheHitPercent / 100;
  const originPeak = peak * originFraction;
  const clientGB = (daily * input.payloadKB) / 1000000;
  return {
    daily,
    average,
    peak,
    originPeak,
    clientGB,
    originGB: clientGB * originFraction,
    peakMbps: (peak * input.payloadKB * 8) / 1000,
    inflight: (originPeak * input.meanOriginMs) / 1000,
  };
}

export const latencySamples = {
  steady: Array<number>(100).fill(340),
  uneven: [
    ...Array<number>(90).fill(100),
    ...Array<number>(5).fill(1000),
    ...Array<number>(5).fill(4000),
  ],
};

export function nearestRank(samples: readonly number[], percentile: number) {
  if (!samples.length || percentile <= 0 || percentile > 100) {
    throw new RangeError("Percentile requires samples and a rank in (0, 100].");
  }
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.ceil((percentile / 100) * sorted.length) - 1];
}

export function latencySummary(samples: readonly number[], target: number) {
  return {
    mean: samples.reduce((sum, value) => sum + value, 0) / samples.length,
    p50: nearestRank(samples, 50),
    p95: nearestRank(samples, 95),
    p99: nearestRank(samples, 99),
    within: (samples.filter((value) => value <= target).length / samples.length) * 100,
  };
}
