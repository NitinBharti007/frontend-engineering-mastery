"use client";
import { useState, type ReactNode } from "react";
import { StoryBeat } from "./learning-story";
import {
  compatibility,
  migrationReady,
  releaseGate,
  riskRegister,
  weightedScore,
} from "@/lib/evolution-lab";
const button = "fem-action core-smallbtn";
function Workshop({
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
        <span className="eyebrow">TaskSpace · Engineering decision</span>
        <strong>{title}</strong>
        <p>{guide}</p>
      </div>
      <StoryBeat
        person="asha"
        pose="think"
        quote="Can our team ship safely while older clients still work?"
      />
      {children}
      <p>
        Local educational simulation only. No real deployments, accounts or user data are changed.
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
export function ArchitectureDecisionLab() {
  const [priority, setPriority] = useState<"delivery" | "operations">("delivery");
  const weights =
    priority === "delivery" ? { cost: 2, risk: 1, speed: 4 } : { cost: 2, risk: 4, speed: 1 };
  const options = [
    { option: "Modular monolith", cost: 4, risk: 4, speed: 5 },
    { option: "Micro-frontends", cost: 2, risk: 2, speed: 2 },
  ];
  const scores = options.map((option) => ({
    name: option.option,
    score: weightedScore(option, weights),
  }));
  return (
    <Workshop
      name="Architecture decision lab"
      title="Record a trade-off, not just a preference"
      guide="Choose what matters to the team. Higher scores represent a better fit in this fictional rubric."
    >
      <div className="story-choice-grid" role="group" aria-label="Architecture priorities">
        <button
          className={button}
          aria-pressed={priority === "delivery"}
          onClick={() => setPriority("delivery")}
        >
          Fast delivery
        </button>
        <button
          className={button}
          aria-pressed={priority === "operations"}
          onClick={() => setPriority("operations")}
        >
          Operational simplicity
        </button>
      </div>
      <Output>
        {scores.map((item) => item.name + ": " + item.score).join(" · ")}. Document the assumptions
        and consequences in an ADR.
      </Output>
      <p>
        Why: a decision record explains context, alternatives, trade-offs and reversal cost. Scores
        are assumptions to discuss, not universal architecture rankings.
      </p>
    </Workshop>
  );
}
export function CompatibilityLab() {
  const [client, setClient] = useState(1);
  const [oldReaders, setOldReaders] = useState(true);
  const [backfilled, setBackfilled] = useState(false);
  const ready = migrationReady({ oldReaders, newReaders: true, backfilled, verified: true });
  return (
    <Workshop
      name="Compatibility migration lab"
      title="Expand before you contract"
      guide="Old clients need version 1 support. Test compatibility and whether it is safe to remove the old database field."
    >
      <div className="story-choice-grid" role="group" aria-label="Client versions">
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            className={button}
            aria-pressed={client === n}
            onClick={() => setClient(n)}
          >
            Client v{n}
          </button>
        ))}
      </div>
      <div className="story-choice-grid" role="group" aria-label="Migration steps">
        <button
          className={button}
          aria-pressed={backfilled}
          onClick={() => setBackfilled((v) => !v)}
        >
          Backfill: {backfilled ? "done" : "pending"}
        </button>
        <button
          className={button}
          aria-pressed={!oldReaders}
          onClick={() => setOldReaders((v) => !v)}
        >
          Old readers: {oldReaders ? "active" : "retired"}
        </button>
      </div>
      <Output>
        Client v{client}: {compatibility(client, 1, 2) ? "supported" : "unsupported"}. Remove old
        field: {ready ? "safe in this simplified model" : "NOT YET"}.
      </Output>
      <p>
        Why: deploy compatible readers, backfill and verify data, retire old readers, then remove
        the field. Real migrations also need monitoring and a rollback window.
      </p>
    </Workshop>
  );
}
export function ReleaseReadinessLab() {
  const [tests, setTests] = useState(true);
  const [migrationSafe, setMigrationSafe] = useState(false);
  const [rollbackReady, setRollbackReady] = useState(false);
  const [sloHealthy, setSloHealthy] = useState(true);
  const result = releaseGate({ tests, migrationSafe, rollbackReady, sloHealthy });
  return (
    <Workshop
      name="Release readiness lab"
      title="Who approves the release?"
      guide="Toggle the four release gates. The team should ship only when every gate is satisfied."
    >
      <div className="story-choice-grid" role="group" aria-label="Release gates">
        <button className={button} aria-pressed={tests} onClick={() => setTests((v) => !v)}>
          Tests: {tests ? "pass" : "fail"}
        </button>
        <button
          className={button}
          aria-pressed={migrationSafe}
          onClick={() => setMigrationSafe((v) => !v)}
        >
          Migration: {migrationSafe ? "safe" : "unsafe"}
        </button>
        <button
          className={button}
          aria-pressed={rollbackReady}
          onClick={() => setRollbackReady((v) => !v)}
        >
          Rollback: {rollbackReady ? "ready" : "missing"}
        </button>
        <button
          className={button}
          aria-pressed={sloHealthy}
          onClick={() => setSloHealthy((v) => !v)}
        >
          SLO: {sloHealthy ? "healthy" : "degraded"}
        </button>
      </div>
      <Output>{result.ship ? "READY TO SHIP" : "BLOCKED: " + result.blockers.join(", ")}.</Output>
      <p>
        Why: an explicit owner reviews evidence from CI, migration checks, production signals and
        rollback drills before approving exposure.
      </p>
    </Workshop>
  );
}
export function DebtRiskLab() {
  const [mitigated, setMitigated] = useState(false);
  const score = riskRegister([
    { likelihood: 4, impact: 5, mitigated },
    { likelihood: 2, impact: 2, mitigated: false },
  ]);
  return (
    <Workshop
      name="Technical debt and risk lab"
      title="Make hidden risk visible"
      guide="TaskSpace has a fragile shared dependency. Add a mitigation and compare the relative risk score."
    >
      <div className="story-choice-grid" role="group" aria-label="Risk mitigation">
        <button className={button} aria-pressed={!mitigated} onClick={() => setMitigated(false)}>
          No mitigation
        </button>
        <button className={button} aria-pressed={mitigated} onClick={() => setMitigated(true)}>
          Add contract tests and owner
        </button>
      </div>
      <Output>
        Illustrative risk score: {score}.{" "}
        {mitigated ? "Risk reduced, not eliminated." : "High-priority debt needs an owner."}
      </Output>
      <p>
        Why: prioritize debt by impact, likelihood and cost of delay. A numeric risk matrix supports
        discussion but is not an objective probability estimate.
      </p>
    </Workshop>
  );
}
