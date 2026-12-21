"use client";
import { useState, type ReactNode } from "react";
import { StoryBeat } from "./learning-story";
import {
  alertDecision,
  errorBudget,
  percentile,
  redact,
  successRate,
  traceSummary,
} from "@/lib/observability-lab";
const btn = "fem-action core-smallbtn";
function Lab({
  name,
  title,
  guide,
  children,
}: {
  name: string;
  title: string;
  guide: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={name}>
      <div className="story-mission">
        <span className="eyebrow">Observability · Local experiment</span>
        <strong>{title}</strong>
        <p>{guide}</p>
      </div>
      <StoryBeat
        person="ravi"
        pose="think"
        quote="Users report a slow board. What evidence helps us find the cause?"
      />
      {children}
      <p>
        Fictional deterministic telemetry only. No analytics, personal information or network
        requests are collected.
      </p>
    </section>
  );
}
function Result({ children }: { children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      {children}
    </div>
  );
}
export function SloBudgetLab() {
  const [failures, setFailures] = useState(4);
  const allowed = errorBudget(1000, 99.9);
  return (
    <Lab
      name="SLO and error budget lab"
      title="Can TaskSpace meet its reliability target?"
      guide="For 1,000 requests, compare observed failures against a 99.9% success target. Predict the result before clicking."
    >
      <div className="story-choice-grid" role="group" aria-label="Choose failed requests">
        {[0, 1, 4, 12].map((n) => (
          <button
            key={n}
            className={btn}
            aria-pressed={failures === n}
            onClick={() => setFailures(n)}
          >
            {n} failures
          </button>
        ))}
      </div>
      <Result>
        Success rate: {successRate(1000 - failures, 1000)}%. Budget: {allowed} failure(s).{" "}
        {failures <= allowed ? "Target met." : "Budget exceeded."}
      </Result>
      <p>
        Why: an SLI measures what users experience; an SLO sets the reliability objective. Error
        budget guides release risk, not a promise of zero outages.
      </p>
    </Lab>
  );
}
export function LatencyTailLab() {
  const [spike, setSpike] = useState(false);
  const values = spike
    ? [70, 80, 85, 90, 95, 100, 110, 120, 250, 2800]
    : [70, 80, 85, 90, 95, 100, 110, 120, 130, 140];
  return (
    <Lab
      name="Latency percentile lab"
      title="Why averages hide slow users"
      guide="Inject a single very slow request. Compare the average with p50, p90 and p99 on a tiny sample."
    >
      <div className="story-choice-grid" role="group" aria-label="Latency distribution">
        <button className={btn} onClick={() => setSpike(false)}>
          Normal traffic
        </button>
        <button className={btn} onClick={() => setSpike(true)}>
          Inject slow request
        </button>
      </div>
      <Result>
        Mean: {Math.round(values.reduce((a, b) => a + b, 0) / values.length)} ms. p50:{" "}
        {percentile(values, 50)} ms; p90: {percentile(values, 90)} ms; p99: {percentile(values, 99)}{" "}
        ms.
      </Result>
      <p>
        Why: tail latency exposes outliers. Real dashboards need larger windows and sufficient
        sample sizes before drawing conclusions.
      </p>
    </Lab>
  );
}
export function TraceJourneyLab() {
  const [trace, setTrace] = useState("slow");
  const events = [
    { traceId: "slow", span: "browser", duration: 80 },
    { traceId: "slow", span: "api", duration: 190 },
    { traceId: "slow", span: "database", duration: 1200, error: true },
    { traceId: "fast", span: "browser", duration: 40 },
    { traceId: "fast", span: "api", duration: 90 },
    { traceId: "fast", span: "database", duration: 30 },
  ];
  const summary = traceSummary(events, trace);
  return (
    <Lab
      name="Trace investigation lab"
      title="Follow one request across services"
      guide="Choose a fast or slow trace. Find the slowest span and errors without guessing from a screenshot."
    >
      <div className="story-choice-grid" role="group" aria-label="Trace selection">
        <button className={btn} onClick={() => setTrace("fast")}>
          Healthy request
        </button>
        <button className={btn} onClick={() => setTrace("slow")}>
          Slow request
        </button>
      </div>
      <Result>
        Trace {trace}: {summary.spans} spans; slowest: {summary.slowest}; errors: {summary.errors}.{" "}
        {summary.errors
          ? "Investigate database failure and dependency timing."
          : "No error recorded in this example."}
      </Result>
      <p>
        Why: trace IDs connect related events across browser, API and database. Span duration alone
        does not prove causality or account for parallel work.
      </p>
    </Lab>
  );
}
export function AlertPrivacyLab() {
  const [errors, setErrors] = useState(0);
  const [traffic, setTraffic] = useState(100);
  const sanitized = redact({
    action: "task.save",
    traceId: "demo-42",
    email: "asha@example.test",
    token: "secret",
  });
  return (
    <Lab
      name="Alerting and privacy lab"
      title="Alert on meaningful errors, not private data"
      guide="Change the error count and traffic volume. Watch how a minimum sample threshold avoids noisy alerts."
    >
      <div className="story-choice-grid" role="group" aria-label="Alert conditions">
        <button className={btn} onClick={() => setErrors(0)}>
          0 errors
        </button>
        <button className={btn} onClick={() => setErrors(10)}>
          10 errors
        </button>
        <button className={btn} onClick={() => setTraffic(10)}>
          10 requests
        </button>
        <button className={btn} onClick={() => setTraffic(100)}>
          100 requests
        </button>
      </div>
      <Result>
        Alert status: {alertDecision(Math.min(errors, traffic), traffic, 50, 5)}. Safe log:{" "}
        {sanitized.action}, {sanitized.traceId}, email {sanitized.email}, token {sanitized.token}.
      </Result>
      <p>
        Why: alerts need traffic context and an owner. Structured logs must omit secrets and
        sensitive identifiers; sampling and retention require a privacy policy.
      </p>
    </Lab>
  );
}
