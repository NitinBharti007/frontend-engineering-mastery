"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Database, Monitor } from "lucide-react";
import {
  acknowledgementTrace,
  conflictTrace,
  idempotencyTrace,
  readYourWritesTrace,
  rollbackTrace,
  saveTrace,
  temporaryTaskTrace,
  type MutationFrame,
  type RepairPolicy,
  type SavePolicy,
} from "@/lib/mutation-lab";
import { StoryBeat, StoryProgress, type StoryRole } from "./learning-story";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";

function MutationWorkshop<T extends string>({
  label,
  mission,
  instructions,
  choices,
  build,
  person = "ravi",
}: {
  label: string;
  mission: string;
  instructions: string;
  choices: readonly (readonly [T, string])[];
  build: (policy: T) => MutationFrame[];
  person?: StoryRole;
}) {
  const [policy, setPolicy] = useState<T>(choices[0][0]);
  const [step, setStep] = useState(0);
  const frames = build(policy);
  const current = frames[step];

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={label}>
      <div className="story-mission">
        <span className="eyebrow">Mutation workshop · Local simulation</span>
        <strong>{mission}</strong>
        <p>{instructions}</p>
      </div>
      <div className="story-choice-grid" role="group" aria-label="Choose a strategy">
        {choices.map(([id, text]) => (
          <button
            key={id}
            type="button"
            className={secondary}
            aria-pressed={policy === id}
            onClick={() => {
              setPolicy(id);
              setStep(0);
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <StoryProgress current={step} labels={frames.map((frame) => frame.label)} />
      <StoryBeat person={person} pose={current.mood} quote={current.detail} />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <Monitor size={22} aria-hidden="true" />
          <strong>Browser · Visible state</strong>
          {current.browser.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
        {current.message && (
          <div className="architecture-provider-arrow">
            {current.message.direction === "down" ? (
              <ArrowDown size={22} aria-hidden="true" />
            ) : (
              <ArrowUp size={22} aria-hidden="true" />
            )}
            <span>
              {current.message.direction === "down" ? "Browser to service" : "Service to browser"} ·{" "}
              {current.message.text}
            </span>
          </div>
        )}
        <div className="architecture-provider-node">
          <Database size={22} aria-hidden="true" />
          <strong>Service · Authoritative state</strong>
          {current.server.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>{current.status}</strong>
        <p>{current.detail}</p>
      </div>
      {step === frames.length - 1 && (
          <div className="architecture-provider-node">
            <strong>Compare final outcomes</strong>
            {choices.map(([id, text]) => {
              const comparison = build(id);
              const final = comparison[comparison.length - 1];
              return (
                <p key={id}>
                  {text}: {final.status}
                  {id === policy ? " (selected)" : ""}
                </p>
              );
            })}
          </div>
      )}
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          Previous step
        </button>
        <button type="button" className={secondary} onClick={() => setStep(0)}>
          Reset
        </button>
        <button
          type="button"
          className={primary}
          disabled={step === frames.length - 1}
          onClick={() => setStep(step + 1)}
        >
          Next step
        </button>
      </div>
    </section>
  );
}

const savePolicies = [
  ["optimistic", "Optimistic · success"],
  ["pessimistic", "Wait for confirmation"],
  ["reject", "Optimistic · rejection"],
  ["unknown", "Lost response"],
] as const;

export function MutationFeedbackLab() {
  return (
    <MutationWorkshop<SavePolicy>
      label="Mutation feedback lab"
      mission="Move a task to Done without pretending an unconfirmed write succeeded"
      instructions="Choose a policy and step through the move. Predict what the browser shows while the write is pending, then compare success, rejection and a lost response. Changing the policy resets the fixture."
      choices={savePolicies}
      build={saveTrace}
    />
  );
}

export function RollbackMutationLab() {
  return (
    <MutationWorkshop<RepairPolicy>
      label="Concurrent rollback lab"
      mission="Preserve a successful task move when another edit fails"
      instructions="Start with the snapshot strategy. Change the title, move the task, accept B, then reject A. Predict which fields remain. Repeat with the confirmed-base strategy."
      choices={[
        ["unsafe", "Restore old snapshot"],
        ["safe", "Remove failed operation"],
      ]}
      build={rollbackTrace}
    />
  );
}

export function AcknowledgementOrderLab() {
  return (
    <MutationWorkshop<RepairPolicy>
      label="Acknowledgement order lab"
      mission="Keep the latest task revision when responses arrive out of order"
      instructions="The server applies A before B, but B responds first. Step through both acknowledgements. Compare accepting every response with checking its revision and covered operations."
      choices={[
        ["unsafe", "Apply every response"],
        ["safe", "Guard revision and coverage"],
      ]}
      build={acknowledgementTrace}
    />
  );
}

export function TemporaryTaskLab() {
  return (
    <MutationWorkshop<RepairPolicy>
      label="Temporary task lab"
      mission="Create one task without creating duplicate rows"
      instructions="Create a local task, receive its creation event before the acknowledgement, and receive the repeated event. Compare appending results with reconciling identities. Inspect the permanent ID and stable UI key."
      choices={[
        ["unsafe", "Append incoming events"],
        ["safe", "Reconcile task identity"],
      ]}
      build={temporaryTaskTrace}
    />
  );
}

export function ConflictResolutionLab() {
  return (
    <MutationWorkshop<RepairPolicy>
      label="Version conflict lab"
      mission="Save your draft without silently erasing a teammate's edit"
      instructions="Both teammates begin at revision 1. Another teammate saves first. Predict what happens to Ravi's old draft when the service accepts an unconditional write or checks the expected version."
      choices={[
        ["unsafe", "Unconditional save"],
        ["safe", "Check version before save"],
      ]}
      build={conflictTrace}
    />
  );
}

export function IdempotencyLab() {
  return (
    <MutationWorkshop<RepairPolicy>
      label="Duplicate submission lab"
      mission="Order one lunch when the first receipt is lost"
      instructions="Send an order, retry the same intention, change the payload under the same key, and finally create a new intention. Compare the actual order counts. This is a fictional service without payments."
      choices={[
        ["unsafe", "No idempotency contract"],
        ["safe", "Scoped idempotency key"],
      ]}
      build={idempotencyTrace}
      person="asha"
    />
  );
}

export function ReadYourWritesLab() {
  return (
    <MutationWorkshop<RepairPolicy>
      label="Read-your-writes lab"
      mission="Keep a confirmed task move visible when a replica is behind"
      instructions="Save the task at the primary, then read from a stale replica. Predict what the screen shows. Compare applying any successful read with retaining the confirmed revision until a sufficiently recent read arrives."
      choices={[
        ["unsafe", "Accept any successful read"],
        ["safe", "Require confirmed revision"],
      ]}
      build={readYourWritesTrace}
    />
  );
}
