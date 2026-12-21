"use client";
import { useState, type ReactNode } from "react";
import { StoryBeat } from "./learning-story";
import {
  assigned,
  experimentSummary,
  flagDecision,
  guardrail,
  rolloutImpact,
  variant,
} from "@/lib/rollout-lab";
const action = "fem-action core-smallbtn";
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
        <span className="eyebrow">Safe delivery · Interactive simulation</span>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
      <StoryBeat
        person="ravi"
        pose="think"
        quote="How do we release a new board without risking everyone at once?"
      />
      {children}
      <p>
        All examples use fictional, deterministic local data. No real users, experiments or
        deployments are changed.
      </p>
    </section>
  );
}
function Outcome({ children }: { children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      {children}
    </div>
  );
}
export function PercentageRolloutLab() {
  const [percentage, setPercentage] = useState(10);
  const [userId, setUserId] = useState(7);
  const flag = { enabled: true, percentage, salt: 3 };
  const result = rolloutImpact(
    Array.from({ length: 100 }, (_, i) => i),
    flag,
  );
  return (
    <Workshop
      name="Percentage rollout lab"
      title="Roll out to a stable cohort"
      description="Choose a rollout percentage, then switch users. A deterministic bucket keeps each user in the same cohort."
    >
      <div className="story-choice-grid" role="group" aria-label="Rollout percentages">
        {[0, 10, 25, 50, 100].map((n) => (
          <button
            className={action}
            key={n}
            aria-pressed={percentage === n}
            onClick={() => setPercentage(n)}
          >
            {n}%
          </button>
        ))}
      </div>
      <div className="story-choice-grid" role="group" aria-label="Example users">
        {[7, 8, 9].map((n) => (
          <button
            className={action}
            key={n}
            aria-pressed={userId === n}
            onClick={() => setUserId(n)}
          >
            User {n}
          </button>
        ))}
      </div>
      <Outcome>
        User {userId}: {assigned(userId, flag) ? "new board" : "old board"}. {result.eligible} of{" "}
        {result.total} example users receive the new board.
      </Outcome>
      <p>
        Why: stable bucketing prevents users from jumping between experiences on refresh. Real flags
        also need identity rules, persistence and server-side enforcement for sensitive
        capabilities.
      </p>
    </Workshop>
  );
}
export function ExperimentLab() {
  const [improved, setImproved] = useState(false);
  const summary = experimentSummary(
    { conversions: 20, visitors: 100 },
    { conversions: improved ? 30 : 18, visitors: 100 },
  );
  return (
    <Workshop
      name="A/B experiment lab"
      title="Is the new board actually better?"
      description="Compare two equally sized fictional groups. See why observing a difference is not the same as proving causation."
    >
      <div className="story-choice-grid" role="group" aria-label="Experiment outcomes">
        <button className={action} onClick={() => setImproved(false)}>
          Treatment: 18 saves
        </button>
        <button className={action} onClick={() => setImproved(true)}>
          Treatment: 30 saves
        </button>
      </div>
      <Outcome>
        Control: {(summary.controlRate * 100).toFixed(0)}%. Treatment:{" "}
        {(summary.treatmentRate * 100).toFixed(0)}%. Difference: {summary.liftPoints} percentage
        points. User 7 assignment: {variant(7, 5)}.
      </Outcome>
      <p>
        Why: conversion differences require enough sample size, pre-defined metrics and statistical
        analysis before claiming improvement. Keep experiment assignment stable and avoid changing
        the population midway.
      </p>
    </Workshop>
  );
}
export function RolloutGuardrailLab() {
  const [regression, setRegression] = useState<"none" | "errors" | "latency">("none");
  const result = guardrail({
    errorRate: regression === "errors" ? 7 : 1,
    latencyP95: regression === "latency" ? 1600 : 500,
    errorLimit: 5,
    latencyLimit: 1000,
  });
  return (
    <Workshop
      name="Rollout guardrail lab"
      title="Stop a harmful rollout"
      description="Simulate an error spike or slow p95 response. Guardrails decide whether to continue."
    >
      <div className="story-choice-grid" role="group" aria-label="Rollout conditions">
        <button className={action} onClick={() => setRegression("none")}>
          Healthy
        </button>
        <button className={action} onClick={() => setRegression("errors")}>
          Error spike
        </button>
        <button className={action} onClick={() => setRegression("latency")}>
          Slow p95
        </button>
      </div>
      <Outcome>
        {result.continueRollout
          ? "CONTINUE: sample guardrails pass."
          : "PAUSE: " + result.reasons.join(" and ") + " exceeds the threshold."}
      </Outcome>
      <p>
        Why: progressive delivery needs measurable rollback conditions and someone responsible for
        responding, not just a percentage slider.
      </p>
    </Workshop>
  );
}
export function KillSwitchLab() {
  const [killSwitch, setKillSwitch] = useState(false);
  const [healthy, setHealthy] = useState(true);
  const decision = flagDecision({
    killSwitch,
    dependencyHealthy: healthy,
    percentage: 100,
    userId: 7,
  });
  return (
    <Workshop
      name="Kill switch lab"
      title="Recover without a new deployment"
      description="Disable the feature or simulate a dependency outage. Watch the experience fall back safely."
    >
      <div className="story-choice-grid" role="group" aria-label="Recovery controls">
        <button
          className={action}
          aria-pressed={killSwitch}
          onClick={() => setKillSwitch((v) => !v)}
        >
          Kill switch: {killSwitch ? "ON" : "OFF"}
        </button>
        <button className={action} aria-pressed={!healthy} onClick={() => setHealthy((v) => !v)}>
          Dependency: {healthy ? "healthy" : "down"}
        </button>
      </div>
      <Outcome>
        TaskSpace displays the {decision}.{" "}
        {decision === "old experience"
          ? "Fallback protects the task flow."
          : "New board is enabled."}
      </Outcome>
      <p>
        Why: kill switches must have a safe default and be tested before an incident. A flag is not
        a replacement for permissions or data migration planning.
      </p>
    </Workshop>
  );
}
