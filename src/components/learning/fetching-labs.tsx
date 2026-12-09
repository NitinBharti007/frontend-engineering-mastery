"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Database, Monitor } from "lucide-react";
import { initialTasks } from "@/lib/api-design-lab";
import {
  boardRecovery,
  boardSchedule,
  inputSchedule,
  retryTrace,
  searchRace,
  type BoardScenario,
  type InputPolicy,
  type RacePolicy,
  type RetryScenario,
  type ScheduleMode,
} from "@/lib/fetching-lab";
import { StoryBeat, StoryProgress } from "./learning-story";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";

function Choices<T extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="story-choice-grid" role="group" aria-label={label}>
      {choices.map(([id, text]) => (
        <button
          key={id}
          type="button"
          className={secondary}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function StepControls({
  step,
  last,
  onChange,
}: {
  step: number;
  last: number;
  onChange: (step: number) => void;
}) {
  return (
    <div className="story-action-row">
      <button
        type="button"
        className={secondary}
        disabled={step === 0}
        onClick={() => onChange(step - 1)}
      >
        Previous step
      </button>
      <button type="button" className={secondary} onClick={() => onChange(0)}>
        Reset
      </button>
      <button
        type="button"
        className={primary}
        disabled={step === last}
        onClick={() => onChange(step + 1)}
      >
        Next step
      </button>
    </div>
  );
}

const schedules = [
  ["sequential", "One after another"],
  ["parallel", "All at once"],
  ["limited", "At most two at once"],
] as const;

export function RequestScheduleLab() {
  const [mode, setMode] = useState<ScheduleMode>("sequential");
  const { timeline, total } = boardSchedule(mode);
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Request scheduling lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Open the workspace</span>
        <strong>Can Ravi load three independent sections faster?</strong>
        <p>
          Predict which strategy finishes first. Change the strategy and compare the start and
          finish times on the same 1,300 millisecond scale. A bar is a request in flight, not
          downloaded bytes.
        </p>
      </div>
      <Choices label="Request strategy" choices={schedules} value={mode} onChange={setMode} />
      <StoryBeat
        person="ravi"
        pose={mode === "sequential" ? "wait" : "explain"}
        quote={
          mode === "sequential"
            ? "Why am I waiting for tasks before asking for unrelated members?"
            : "I can overlap independent requests, subject to a resource budget."
        }
      />
      <div className="web-flow-detail fetch-timeline">
        {timeline.map(({ name, start, end }) => (
          <div className="fetch-timeline-row" key={name}>
            <div className="core-row core-between core-wrap">
              <strong>{name}</strong>
              <span>
                {start}–{end} ms
              </span>
            </div>
            <div className="fetch-timeline-track" aria-hidden="true">
              <span
                key={mode}
                style={{
                  marginLeft: (start / 1300) * 100 + "%",
                  width: ((end - start) / 1300) * 100 + "%",
                }}
              />
            </div>
          </div>
        ))}
        <div className="core-row core-between core-wrap core-small">
          <span>0 ms</span>
          <span>1,300 ms</span>
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>Board complete in {total} ms</strong>
        <p>
          {mode === "sequential"
            ? "All three durations are added."
            : mode === "limited"
              ? "Activity starts at 400 ms when the first slot becomes free."
              : "All three start at zero; the slowest request sets the completion time."}{" "}
          These are simulated durations, not measurements of a real network.
        </p>
        <p>
          Compared with sequential loading: {boardSchedule("sequential").total - total} ms saved.
          Maximum concurrent requests: {mode === "sequential" ? 1 : mode === "limited" ? 2 : 3}.
        </p>
      </div>
      <div className="story-action-row">
        <button type="button" className={secondary} onClick={() => setMode("sequential")}>
          Reset
        </button>
      </div>
    </section>
  );
}

const racePolicies = [
  ["unguarded", "Apply every response"],
  ["guard", "Ignore stale responses"],
  ["cancel", "Cancel old request + guard"],
] as const;
const raceSteps = ["Ready", "Search Design", "Search Review", "Review returns", "Design returns"];

export function SearchRaceLab() {
  const [policy, setPolicy] = useState<RacePolicy>("unguarded");
  const [step, setStep] = useState(0);
  const state = searchRace(policy, step);
  const messages = [
    "Predict what happens when an earlier request takes longer than a later request.",
    "Request 1 asks for Design. Its response would arrive at 900 ms.",
    policy === "cancel"
      ? "Request 2 asks for Review. The browser cancels request 1 and tracks request 2."
      : "Request 2 asks for Review while request 1 is still in flight.",
    "The Review response arrives at 300 ms and fills the search result.",
    state.mismatch
      ? "The old Design response overwrites Review. The input and result no longer agree."
      : policy === "cancel"
        ? "Request 1 was canceled. The latest-request guard also protects against a late completion."
        : "Request 1 completes, but its identity is stale. Keep the Review result.",
  ];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Search race lab">
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Checkpoint 2</span>
        <strong>Help Ravi keep the search results in sync</strong>
        <p>
          Start with Apply every response and use Next step four times. Compare the input with the
          result. Repeat with the guard, then cancellation. The clock is simulated.
        </p>
      </div>
      <Choices
        label="Response handling"
        choices={racePolicies}
        value={policy}
        onChange={(value) => {
          setPolicy(value);
          setStep(0);
        }}
      />
      <StoryProgress current={step} labels={raceSteps} />
      <StoryBeat
        person="ravi"
        pose={step === 4 ? (state.mismatch ? "worried" : "happy") : step === 0 ? "think" : "tap"}
        quote={messages[step]}
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <Monitor size={22} aria-hidden="true" />
          <strong>Browser · Task search</strong>
          <p>Search input: {state.query || "Empty"}</p>
          <p>Result: {state.title ?? (step === 0 ? "No search yet" : "Loading…")}</p>
        </div>
        {step > 0 && (
          <div className="architecture-provider-arrow fetch-message" key={step + policy}>
            {step <= 2 ? (
              <ArrowDown size={22} aria-hidden="true" />
            ) : (
              <ArrowUp size={22} aria-hidden="true" />
            )}
            <span>
              {step === 1
                ? "Browser to service · GET /tasks?q=Design · Request 1"
                : step === 2
                  ? "Browser to service · GET /tasks?q=Review · Request 2"
                  : step === 3
                    ? "Service to browser · Review result · Request 2"
                    : policy === "cancel"
                      ? "Request 1 canceled · No result applied"
                      : "Service to browser · Design result · Request 1"}
            </span>
          </div>
        )}
        <div className="architecture-provider-node">
          <Database size={22} aria-hidden="true" />
          <strong>Simulated task service</strong>
          <p>Request 1 (Design): {state.first}</p>
          <p>Request 2 (Review): {state.second}</p>
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>
          At {state.time} ms ·{" "}
          {state.mismatch
            ? "Wrong result"
            : step === 4
              ? "Latest result preserved"
              : raceSteps[step]}
        </strong>
        <p>{messages[step]}</p>
      </div>
      <StepControls step={step} last={4} onChange={setStep} />
    </section>
  );
}

const inputPolicies = [
  ["every", "Every input"],
  ["debounce", "Debounce 250 ms"],
  ["throttle", "Leading throttle 250 ms"],
] as const;

export function InputRateLab() {
  const [policy, setPolicy] = useState<InputPolicy>("every");
  const { events, sends } = inputSchedule(policy);
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Input rate lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Reduce unnecessary searches</span>
        <strong>Five keystrokes do not have to mean five requests</strong>
        <p>
          Asha types five characters in two bursts. Choose a policy and predict which moments
          trigger requests. Compare the input events with the send events below.
        </p>
      </div>
      <Choices label="Input policy" choices={inputPolicies} value={policy} onChange={setPolicy} />
      <StoryBeat
        person="asha"
        pose="tap"
        quote="I want my final search result, without making the server work for every keystroke."
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Input events (milliseconds)</strong>
          <div className="fetch-event-list">
            {events.map((time) => (
              <span key={time}>{time} ms</span>
            ))}
          </div>
        </div>
        <div className="architecture-provider-node">
          <strong>Request start events (milliseconds)</strong>
          <div className="fetch-event-list">
            {sends.map((time) => (
              <span key={time}>{time} ms</span>
            ))}
          </div>
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>{sends.length} requests from 5 inputs</strong>
        <p>
          Requests avoided: {events.length - sends.length}. Last request starts at{" "}
          {sends[sends.length - 1]} ms; the final input occurs at {events[events.length - 1]} ms.
        </p>
        <p>
          {policy === "every"
            ? "Every event sends immediately."
            : policy === "debounce"
              ? "Send after 250 ms of silence, including the final character in each burst."
              : "Send immediately, then suppress events within 250 ms. This leading-only policy can miss the final value."}
        </p>
      </div>
      <div className="story-action-row">
        <button type="button" className={secondary} onClick={() => setPolicy("every")}>
          Reset
        </button>
      </div>
    </section>
  );
}

const retryScenarios = [
  ["temporary", "Temporary server failure"],
  ["limited", "Rate limited"],
  ["timeout", "Read timeout"],
  ["forbidden", "Permission denied"],
  ["write", "Uncertain write"],
  ["persistent", "Persistent server failure"],
] as const;

export function RetryPolicyLab() {
  const [scenario, setScenario] = useState<RetryScenario>("temporary");
  const [step, setStep] = useState(0);
  const trace = retryTrace(scenario);
  const attempts = trace.slice(0, step + 1);
  const current = attempts[attempts.length - 1];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Retry policy lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Recover without a retry storm</span>
        <strong>Which failure should the browser retry?</strong>
        <p>
          Choose a failure. Predict whether a second request is safe, then reveal the next attempt.
          This fixture allows at most three total attempts; the jitter samples and clock are fixed.
        </p>
      </div>
      <Choices
        label="Failure scenario"
        choices={retryScenarios}
        value={scenario}
        onChange={(value) => {
          setScenario(value);
          setStep(0);
        }}
      />
      <StoryBeat
        person="ravi"
        pose={current.outcome === "200" ? "happy" : "think"}
        quote="A retry is another operation. I must know whether repeating it is safe."
      />
      <div className="web-flow-detail">
        {attempts.map((attempt, index) => (
          <div className="architecture-provider-node" key={index}>
            <strong>
              Attempt {index + 1} · Start at {attempt.start} ms
            </strong>
            <p>Result: {attempt.outcome}</p>
            <p>{attempt.note}</p>
          </div>
        ))}
      </div>
      <div className="story-insight" role="status">
        <strong>
          {current.outcome === "200"
            ? "Recovered"
            : step === trace.length - 1
              ? "Stop retrying"
              : "Retry scheduled"}
        </strong>
        <p>{current.note}</p>
        <p>
          Attempts used: {attempts.length} of 3.{" "}
          {current.outcome === "200"
            ? "Recovery complete; no further request is needed."
            : step === trace.length - 1
              ? "No automatic retry remains for this outcome."
              : "Next attempt starts at " + trace[step + 1].start + " ms."}
        </p>
      </div>
      <StepControls step={step} last={trace.length - 1} onChange={setStep} />
    </section>
  );
}

const boardScenarios = [
  ["healthy", "Both services available"],
  ["members", "Member service fails"],
  ["tasks", "Task service fails"],
] as const;

export function PartialBoardLab() {
  const [scenario, setScenario] = useState<BoardScenario>("members");
  const [stage, setStage] = useState(0);
  const board = boardRecovery(scenario, stage);
  const failed = board.tasks === "failed" || board.members === "failed";
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="TaskSpace recovery lab">
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Checkpoint 2</span>
        <strong>Keep useful parts of the workspace available</strong>
        <p>
          Load the board with a failed member service. Predict whether tasks should remain visible.
          Retry only the failed section, then compare a critical task-service failure.
        </p>
      </div>
      <Choices
        label="Board services"
        choices={boardScenarios}
        value={scenario}
        onChange={(value) => {
          setScenario(value);
          setStage(0);
        }}
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Task list · {board.taskRequests} request(s)</strong>
          {board.tasks === "ready" ? (
            initialTasks().map((task) => (
              <p key={task.id}>
                {task.title} · {task.status}
              </p>
            ))
          ) : (
            <p>
              {board.tasks === "failed"
                ? "Task service unavailable. Cannot show the board."
                : "Not loaded"}
            </p>
          )}
        </div>
        <div className="architecture-provider-node">
          <strong>Members · {board.memberRequests} request(s)</strong>
          <p>
            {board.members === "ready"
              ? "Ravi · Available"
              : board.members === "failed"
                ? "Member data unavailable"
                : "Not loaded"}
          </p>
        </div>
      </div>
      <StoryBeat
        person="ravi"
        pose={failed ? "worried" : stage === 0 ? "think" : "happy"}
        quote={
          board.tasks === "failed"
            ? "The board needs tasks; keep the error and recovery action visible."
            : board.members === "failed"
              ? "My tasks are still useful, even without member details."
              : "Each independent section has its own result."
        }
      />
      <div className="story-insight" role="status">
        <strong>
          {stage === 0
            ? "Ready to load"
            : board.tasks === "failed"
              ? "Critical failure"
              : board.members === "failed"
                ? "Partial success"
                : "Board ready"}
        </strong>
        <p>
          {board.taskRequests + board.memberRequests} total requests.{" "}
          {stage === 2
            ? "Only the failed section was retried; recovery succeeded in this fixture."
            : "Each section has an independent outcome."}
        </p>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={primary}
          disabled={stage !== 0}
          onClick={() => setStage(1)}
        >
          Load board
        </button>
        <button type="button" className={secondary} disabled={!failed} onClick={() => setStage(2)}>
          Retry failed section
        </button>
        <button type="button" className={secondary} onClick={() => setStage(0)}>
          Reset
        </button>
      </div>
    </section>
  );
}
