"use client";

import { useState } from "react";
import {
  capacityEstimate,
  latencySamples,
  latencySummary,
  type CapacityInputs,
} from "@/lib/capacity-model";
import { StoryBeat } from "./learning-story";
import { LessonSelect } from "./lesson-select";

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
      <div className="story-mission">
        <span className="eyebrow">Mission · Prepare for the sale</span>
        <strong>Ravi&apos;s big sale challenge</strong>
        <p>Choose a scenario. Watch how much work reaches the shop service.</p>
      </div>
      <StoryBeat
        person="ravi"
        pose={
          input.cacheHitPercent === 100
            ? "happy"
            : input.users > baseline.users
              ? "worried"
              : "explain"
        }
        quote={
          input.cacheHitPercent === 100
            ? "The cache handles everything in this ideal model!"
            : input.users > baseline.users
              ? "Ten times the usual shoppers! Can our service keep up?"
              : "A sale is coming. Let's plan before we release."
        }
      >
        <p>Choose a situation first. Watch the workload change before looking at the maths.</p>
      </StoryBeat>
      <div className="core-row core-wrap" role="group" aria-label="Traffic story">
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => setInput(baseline)}
        >
          Normal day
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => setInput({ ...baseline, users: 1000000 })}
        >
          Sale rush
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => setInput({ ...input, cacheHitPercent: 100 })}
        >
          All searches cached
        </button>
      </div>
      <div className="web-flow-detail" role="status">
        <div className="story-traffic">
          <div className="story-traffic-row">
            <strong>Shoppers send searches</strong>
            <p>{decimal(result.peak)} incoming requests/second at modeled peak</p>
            <div className="story-requests" aria-hidden="true">
              {Array.from({ length: 20 }, (_, index) => (
                <span key={index} data-hit={index < input.cacheHitPercent / 5} />
              ))}
            </div>
            <p>These 20 symbols illustrate the proportion of searches, not the actual rate.</p>
          </div>
          <div className="traffic-branches">
            <div className="traffic-branch">
              <span className="eyebrow">Cache hit</span>
              <strong>{input.cacheHitPercent}% answered here</strong>
              <div className="traffic-bar" aria-hidden="true">
                <span style={{ width: input.cacheHitPercent + "%" }} />
              </div>
              <p>Already stored results can return directly to the shopper.</p>
            </div>
            <div className="traffic-branch">
              <span className="eyebrow">Cache miss</span>
              <strong>{100 - input.cacheHitPercent}% forwarded</strong>
              <div className="traffic-bar" data-origin="true" aria-hidden="true">
                <span style={{ width: 100 - input.cacheHitPercent + "%" }} />
              </div>
              <p>{decimal(result.originPeak)} origin requests/second at modeled peak</p>
            </div>
          </div>
          <div className="story-insight">
            <strong>What the cache changes in this model</strong>
            <p>
              Client response payload: {decimal(result.clientGB)} GB/day. A shared cache reduces
              origin work, not the response body bytes reaching clients.
            </p>
            <p>
              Without shared-cache hits, the origin would handle {decimal(result.peak)} requests
              per second at peak. With this hit rate, it handles {decimal(result.originPeak)}.
              The difference is {decimal(result.peak - result.originPeak)} origin requests per
              second avoided.
            </p>
            <p>
              {input.cacheHitPercent === 100
                ? "All modeled reads are cache hits. Real systems still need to populate and refresh the cache."
                : input.cacheHitPercent === 0
                  ? "No read is served from the cache, so every incoming search reaches the origin."
                  : "Only the cache misses reach the origin. Shoppers still receive the same modeled response bodies."}
            </p>
          </div>
        </div>
        <details className="story-details">
          <summary>See all eight estimates</summary>
          <dl className="learning-state-grid">
            {metrics.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </details>
        <details className="story-details">
          <summary>Follow the maths step by step</summary>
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
        </details>
      </div>
      <details className="story-details">
        <summary>Change the assumptions</summary>
        <div className="capacity-controls">
          {controls.map(({ key, label, values }) => (
            <LessonSelect
              key={key}
              label={label}
              value={input[key]}
              onValueChange={(value) => {
                setInput({ ...input, [key]: Number(value) });
              }}
              options={values.map((value) => ({ value, label: String(value) }))}
            />
          ))}
        </div>
      </details>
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
  const [moment, setMoment] = useState(0);
  const fastTime = samples[0];
  const slowTime = samples[99];
  const elapsed = moment === 0 ? 0 : moment === 1 ? fastTime : slowTime;
  const fastReady = elapsed >= fastTime;
  const slowReady = elapsed >= slowTime;
  const finished = elapsed >= slowTime;
  const clockPosition = (elapsed / slowTime) * 100;
  const fastPosition = (fastTime / slowTime) * 100;

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Latency distribution lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Find the hidden slow experience</span>
        <strong>Two shoppers. Same shop. Different experiences.</strong>
        <p>Advance the clock to see each result arrive. Both cases average 340 milliseconds.</p>
      </div>
      <div className="core-row core-wrap" role="group" aria-label="Latency scenario">
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={distribution === "steady"}
          onClick={() => {
            setDistribution("steady");
            setMoment(0);
          }}
        >
          Steady requests
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={distribution === "uneven"}
          onClick={() => {
            setDistribution("uneven");
            setMoment(0);
          }}
        >
          Slow minority
        </button>
      </div>
      <section className="story-experience" aria-label="Shopper experience" aria-live="polite">
        <div className="story-clock">
          <span className="eyebrow">Example clock</span>
          <strong>{elapsed} ms</strong>
        </div>
        <div className="story-split">
          <StoryBeat
            person="asha"
            pose={fastReady ? "happy" : "tap"}
            quote={fastReady ? "My results are here!" : "I'm searching for a keyboard."}
          >
            <p>{fastReady ? "Results ready after " + fastTime + " ms." : "Waiting for results."}</p>
          </StoryBeat>
          <StoryBeat
            person="kabir"
            pose={slowReady ? "happy" : moment === 0 ? "tap" : "worried"}
            quote={slowReady ? "Finally, my results!" : "I'm still waiting."}
          >
            <p>{slowReady ? "Results ready after " + slowTime + " ms." : "Waiting for results."}</p>
          </StoryBeat>
        </div>
        <div className="story-time-comparison">
          <div>
            <span>Asha · {fastTime} ms</span>
            <div className="story-time-track" aria-hidden="true">
              <span style={{ width: Math.min(clockPosition, fastPosition) + "%" }} />
              <i style={{ left: fastPosition + "%" }} />
            </div>
          </div>
          <div>
            <span>Kabir · {slowTime} ms</span>
            <div className="story-time-track" aria-hidden="true">
              <span style={{ width: clockPosition + "%" }} />
              <i style={{ left: "100%" }} />
            </div>
          </div>
          <p>Both timelines use the same scale. The marker shows when each reply arrives.</p>
        </div>
        <p>The two shoppers illustrate actual values from the selected fictional distribution.</p>
      </section>
      <div className="story-action-row">
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={finished}
          onClick={() => setMoment((value) => value + 1)}
        >
          {moment === 0 ? "Receive first result" : "Receive remaining result"}
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => setMoment(0)}>
          Replay story
        </button>
      </div>
      <p>Now inspect the 100 ordered observations to see why the average is misleading.</p>
      <LessonSelect
        label="Readiness target (ms)"
        value={target}
        onValueChange={(value) => setTarget(Number(value))}
        options={[200, 500, 1000, 2000, 4000].map((value) => ({
          value,
          label: String(value),
        }))}
      />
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
        <div className="story-grid-legend">
          <span>
            <i data-meets="true" /> Within target
          </span>
          <span>
            <i data-meets="false" /> Over target
          </span>
          <span>
            <i data-rank="true" /> Selected rank
          </span>
        </div>
        <p>Read from left to right, top to bottom: one square per sorted observation.</p>
        <div className="lab-guide">
          <strong>Read the selected rank</strong>
          <p>
            Rank {rank} is {samples[rank - 1]} ms in this sorted set of 100 observations.
          </p>
          <p>{result.within} out of 100 observations meet the selected target.</p>
          <p>
            {100 - result.within} out of 100 exceed {target} ms. For an illustrative objective
            of at least 95% within this target, the selected sample{" "}
            {result.within >= 95 ? "meets the objective." : "misses the objective."}
          </p>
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
          setMoment(0);
        }}
      >
        Reset
      </button>
    </section>
  );
}
