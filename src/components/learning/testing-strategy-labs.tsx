"use client";
import { useState, type ReactNode } from "react";
import { StoryBeat } from "./learning-story";
import { contractCheck, coverage, flakyOutcome, releaseGate } from "@/lib/testing-strategy-lab";
const button = "fem-action core-smallbtn";
function Workshop({
  name,
  title,
  description,
  children,
}: {
  name: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={name}>
      <div className="story-mission">
        <span className="eyebrow">Testing strategy · Interactive experiment</span>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
      <StoryBeat
        person="ravi"
        pose="think"
        quote="Which test gives us confidence without slowing every change?"
      />
      {children}
      <p>
        All outcomes are deterministic local simulations. No production services or real tests run
        in these experiments.
      </p>
    </section>
  );
}
function Output({ children }: { children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      {children}
    </div>
  );
}
export function TestPortfolioLab() {
  const [selected, setSelected] = useState<string[]>(["price"]);
  const result = coverage(selected);
  return (
    <Workshop
      name="Test portfolio lab"
      title="Choose the right tests"
      description="Toggle tests and watch confidence and execution cost change. Cost units are illustrative."
    >
      <div className="story-choice-grid" role="group" aria-label="Choose test cases">
        {(["price", "retry", "checkout"] as const).map((id) => (
          <button
            key={id}
            className={button}
            aria-pressed={selected.includes(id)}
            onClick={() =>
              setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
            }
          >
            {id}: {selected.includes(id) ? "included" : "excluded"}
          </button>
        ))}
      </div>
      <Output>
        {result.riskCount}/3 risks checked; estimated cost {result.cost} units.{" "}
        {result.missing.length
          ? "Not covered: " + result.missing.join(", ")
          : "All example risks covered."}
      </Output>
      <p>
        Why: unit tests cheaply cover calculations; integration tests verify API boundaries; a few
        E2E journeys verify real user workflows.
      </p>
    </Workshop>
  );
}
export function ContractFailureLab() {
  const [mode, setMode] = useState<"valid" | "shape" | "error">("valid");
  const response =
    mode === "valid"
      ? { status: 200, latency: 120, payload: "task:ready" }
      : mode === "shape"
        ? { status: 200, latency: 120, payload: "task:unknown" }
        : { status: 503, latency: 120, payload: "task:ready" };
  return (
    <Workshop
      name="API contract lab"
      title="Catch a broken API response"
      description="Change the server response and predict whether the consumer contract still passes."
    >
      <div className="story-choice-grid" role="group" aria-label="Mock API responses">
        <button className={button} onClick={() => setMode("valid")}>
          Valid response
        </button>
        <button className={button} onClick={() => setMode("shape")}>
          Wrong payload
        </button>
        <button className={button} onClick={() => setMode("error")}>
          503 error
        </button>
      </div>
      <Output>
        {contractCheck(response)
          ? "PASS: response matches the simplified contract."
          : "FAIL: response breaks the simplified contract."}{" "}
        Status {response.status}; payload {response.payload}.
      </Output>
      <p>
        Why: a successful HTTP status alone cannot prove that fields and semantics match what the UI
        expects.
      </p>
    </Workshop>
  );
}
export function FlakyWaitLab() {
  const [seed, setSeed] = useState(1);
  const [stable, setStable] = useState(false);
  const outcome = flakyOutcome(seed, stable);
  return (
    <Workshop
      name="Flaky test lab"
      title="Replace arbitrary sleeps with conditions"
      description="A task card appears after 250 or 750 ms. Compare a fixed 500 ms sleep with a wait for the visible card."
    >
      <div className="story-choice-grid" role="group" aria-label="Waiting strategy">
        <button className={button} onClick={() => setStable(false)}>
          Fixed 500 ms sleep
        </button>
        <button className={button} onClick={() => setStable(true)}>
          Wait for card to appear
        </button>
        <button className={button} onClick={() => setSeed((n) => n + 1)}>
          Next network timing
        </button>
      </div>
      <Output>
        Card appears at {outcome.arrival} ms. {outcome.passed ? "PASS" : "FAIL"} with{" "}
        {stable ? "condition-based waiting" : "fixed sleep"}.
      </Output>
      <p>
        Why: condition-based waits follow application readiness; arbitrary timeouts create
        nondeterministic failures. Set a sensible maximum timeout and diagnose genuine hangs.
      </p>
    </Workshop>
  );
}
export function ReleaseGateLab() {
  const [checks, setChecks] = useState({
    critical: true,
    accessibility: true,
    performance: true,
    flaky: true,
  });
  const result = releaseGate(checks);
  return (
    <Workshop
      name="Release quality gate lab"
      title="Would you ship this build?"
      description="Flip checks to simulate a regression and see why the release gate blocks."
    >
      <div className="story-choice-grid" role="group" aria-label="Release checks">
        {(Object.keys(checks) as (keyof typeof checks)[]).map((key) => (
          <button
            key={key}
            className={button}
            aria-pressed={checks[key]}
            onClick={() => setChecks((s) => ({ ...s, [key]: !s[key] }))}
          >
            {key}: {checks[key] ? "pass" : "fail"}
          </button>
        ))}
      </div>
      <Output>
        {result.allowed
          ? "SHIP: all example gates passed."
          : "BLOCK: failed gates — " + result.failures.join(", ") + "."}
      </Output>
      <p>
        Why: passing unit tests is not enough when accessibility, user journeys or performance
        budgets regress. Quarantined flaky tests need ownership and repair, not silent deletion.
      </p>
    </Workshop>
  );
}
