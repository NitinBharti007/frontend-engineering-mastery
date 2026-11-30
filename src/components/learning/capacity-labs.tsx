"use client";

import { useState } from "react";
import {
  capacityEstimate,
  latencySamples,
  latencySummary,
  type CapacityInputs,
} from "@/lib/capacity-model";

const baseline: CapacityInputs = {
  users: 100000,
  searches: 6,
  peakFactor: 5,
  payloadKB: 20,
  cacheHitPercent: 60,
  meanOriginMs: 400,
};

const controls: {
  key: keyof CapacityInputs;
  label: string;
  values: number[];
}[] = [
  { key: "users", label: "Daily active users", values: [1000, 10000, 50000, 100000, 1000000] },
  { key: "searches", label: "Searches per user/day", values: [2, 6, 8, 20] },
  { key: "peakFactor", label: "Peak traffic multiplier", values: [1, 2, 4, 5, 10] },
  { key: "payloadKB", label: "Response body (KB)", values: [10, 20, 25, 100] },
  { key: "cacheHitPercent", label: "Shared-cache hits (%)", values: [0, 25, 50, 60, 90, 100] },
  { key: "meanOriginMs", label: "Mean origin duration (ms)", values: [100, 300, 400, 1000] },
];

function decimal(value: number) {
  return value.toFixed(2);
}

export function CapacityEstimateLab() {
  const [input, setInput] = useState(baseline);
  const result = capacityEstimate(input);
  const originFormula = [
    decimal(result.peak),
    "×",
    decimal(1 - input.cacheHitPercent / 100),
    "≈",
    decimal(result.originPeak),
    "requests/sec",
  ].join(" ");
  const metrics = [
    ["Daily search requests", String(result.daily)],
    ["Average incoming RPS", decimal(result.average)],
    ["Peak incoming RPS", decimal(result.peak)],
    ["Peak origin RPS", decimal(result.originPeak)],
    ["Client response GB/day", decimal(result.clientGB)],
    ["Origin response GB/day", decimal(result.originGB)],
    ["Peak client Mbit/s", decimal(result.peakMbps)],
    ["Mean in-flight origin requests", decimal(result.inflight)],
  ];

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Capacity estimate lab">
      <strong>Explore the workload model</strong>
      <p>Change an assumption and compare the calculated traffic and payload at each boundary.</p>
      <div className="lab-guide">
        <strong>Your mission: prepare for a sale</strong>
        <p>Try 100% shared-cache hits. Will the bytes delivered to shoppers decrease?</p>
        <p>Reset, then choose 1,000,000 daily users. See how peak traffic changes.</p>
      </div>
      <div className="capacity-controls">
        {controls.map(({ key, label, values }) => (
          <label key={key}>
            <span>{label}</span>
            <select
              value={input[key]}
              onChange={(event) => {
                setInput({ ...input, [key]: Number(event.target.value) });
              }}
            >
              {values.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="web-flow-detail" role="status">
        <dl className="learning-state-grid">
          {metrics.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="capacity-boundaries">
          <div>
            <strong>Browser to shared cache</strong>
            <p>{decimal(result.peak)} incoming requests/second at modeled peak</p>
          </div>
          <div>
            <strong>Cache to origin</strong>
            <p>{decimal(result.originPeak)} origin requests/second at modeled peak</p>
            <div className="capacity-share" aria-hidden="true">
              <span style={{ width: 100 - input.cacheHitPercent + "%" }} />
            </div>
            <p>Origin share: {100 - input.cacheHitPercent}% of requests</p>
          </div>
        </div>
        <div className="lab-guide">
          <strong>How the numbers are calculated</strong>
          <p>Daily searches: users × searches per user.</p>
          <code>
            {input.users} × {input.searches} = {result.daily}
          </code>
          <p>Daily searches divided by 86,400 seconds gives the average rate.</p>
          <code>
            {result.daily} ÷ 86400 = {decimal(result.average)} requests/sec
          </code>
          <p>Multiply the unrounded average by the peak multiplier.</p>
          <p>Peak origin requests equal peak incoming requests × the cache-miss fraction.</p>
          <code>{originFormula}</code>
          <p>Daily client payload = daily searches × response KB ÷ 1,000,000.</p>
          <p>Peak bit rate = peak requests × response KB × 8 ÷ 1,000.</p>
          <p>Mean in-flight origin requests = origin rate × mean duration in seconds.</p>
          <p>Shared-cache hits reduce origin traffic, not the response bytes sent to shoppers.</p>
        </div>
      </div>
      <button type="button" className="fem-action core-smallbtn" onClick={() => setInput(baseline)}>
        Reset
      </button>
      <p>Payload estimate only. No real requests or timings are measured.</p>
    </section>
  );
}

type Distribution = keyof typeof latencySamples;

export function LatencyPercentileLab() {
  const [distribution, setDistribution] = useState<Distribution>("uneven");
  const [target, setTarget] = useState(1000);
  const samples = latencySamples[distribution];
  const result = latencySummary(samples, target);
  const metrics = [
    ["Mean", result.mean],
    ["p50", result.p50],
    ["p95", result.p95],
    ["p99", result.p99],
  ];
  const scenario =
    distribution === "steady" ? "All 100 samples: 340 ms" : "90 × 100 ms; 5 × 1000 ms; 5 × 4000 ms";
  const [rank, setRank] = useState(95);

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Latency distribution lab">
      <strong>Same mean, different experience</strong>
      <div className="lab-guide">
        <strong>Which shop feels faster?</strong>
        <p>Compare the steady and uneven cases. Both average 340 milliseconds.</p>
        <p>Choose a percentile, find its numbered square, then change the target.</p>
      </div>
      <div className="core-row core-wrap" role="group" aria-label="Latency scenario">
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={distribution === "steady"}
          onClick={() => setDistribution("steady")}
        >
          Steady requests
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={distribution === "uneven"}
          onClick={() => setDistribution("uneven")}
        >
          Slow minority
        </button>
      </div>
      <label className="capacity-controls">
        <span>Readiness target (ms)</span>
        <select value={target} onChange={(event) => setTarget(Number(event.target.value))}>
          {[200, 500, 1000, 2000, 4000].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <div className="core-row core-wrap" role="group" aria-label="Inspect percentile rank">
        {[50, 95, 99].map((value) => (
          <button
            key={value}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={rank === value}
            onClick={() => setRank(value)}
          >
            {"p" + value}
          </button>
        ))}
      </div>
      <div className="web-flow-detail" role="status">
        <p>{scenario}</p>
        <div className="latency-grid" aria-hidden="true">
          {samples.map((value, index) => (
            <span key={index} data-meets={value <= target} data-rank={index + 1 === rank}>
              {index + 1 === rank ? rank : ""}
            </span>
          ))}
        </div>
        <p>One square per ordered observation. Filled squares meet the target.</p>
        <div className="lab-guide">
          <strong>Read the selected rank</strong>
          <p>
            Rank {rank} is {samples[rank - 1]} ms in this sorted set of 100 observations.
          </p>
          <p>{result.within} out of 100 observations meet the selected target.</p>
          <p>The mean alone cannot tell you how long a slow minority waited.</p>
        </div>
        <dl className="learning-state-grid">
          {metrics.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value} ms</dd>
            </div>
          ))}
          <div>
            <dt>Meeting target</dt>
            <dd>{result.within}%</dd>
          </div>
        </dl>
        <p>Nearest ranks for 100 samples: p50 = 50, p95 = 95, p99 = 99.</p>
      </div>
      <button
        type="button"
        className="fem-action core-smallbtn"
        onClick={() => {
          setDistribution("uneven");
          setTarget(1000);
          setRank(95);
        }}
      >
        Reset
      </button>
    </section>
  );
}
