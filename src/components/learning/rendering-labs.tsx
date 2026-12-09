"use client";

import { useState } from "react";
import { ArrowUp, Database, Monitor } from "lucide-react";
import {
  attachBehavior,
  componentBoundaryTrace,
  currentRoute,
  directNavigation,
  incrementHydrated,
  initialHydration,
  initialNavigation,
  navigate,
  receiveMarkup,
  regenerationTrace,
  rememberScroll,
  renderingTrace,
  routeLoadingTrace,
  routeTitle,
  streamingTrace,
  traverse,
  type BoundaryMode,
  type HydrationMode,
  type RegenerationMode,
  type RenderFrame,
  type RenderMode,
  type RouteMode,
  type StreamingMode,
} from "@/lib/rendering-lab";
import { StoryBeat, StoryProgress, type StoryRole } from "./learning-story";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";

function Choices<T extends string>({
  choices,
  value,
  onChange,
  label,
}: {
  choices: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
  label: string;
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

function TraceWorkshop<T extends string>({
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
  build: (policy: T) => RenderFrame[];
  person?: StoryRole;
}) {
  const [policy, setPolicy] = useState<T>(choices[0][0]);
  const [step, setStep] = useState(0);
  const frames = build(policy);
  const frame = frames[step];

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={label}>
      <div className="story-mission">
        <span className="eyebrow">Rendering workshop · Local simulation</span>
        <strong>{mission}</strong>
        <p>{instructions}</p>
      </div>
      <Choices
        label="Choose a strategy"
        choices={choices}
        value={policy}
        onChange={(value) => {
          setPolicy(value);
          setStep(0);
        }}
      />
      <StoryProgress current={step} labels={frames.map((item) => item.label)} />
      <StoryBeat person={person} pose={frame.mood} quote={frame.detail} />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <Monitor size={22} aria-hidden="true" />
          <strong>Browser · Visible state</strong>
          {frame.browser.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
        {frame.transfer && (
          <div className="architecture-provider-arrow">
            <ArrowUp size={22} aria-hidden="true" />
            <span>Delivery to browser · {frame.transfer}</span>
          </div>
        )}
        <div className="architecture-provider-node">
          <Database size={22} aria-hidden="true" />
          <strong>Service, build or delivery layer</strong>
          {frame.producer.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>{frame.status}</strong>
        <p>{frame.detail}</p>
      </div>
      {step > 0 && (
        <div className="architecture-provider-node">
          <strong>Other strategies at this step</strong>
          {choices
            .filter(([id]) => id !== policy)
            .map(([id, name]) => {
              const alternative = build(id)[step];
              return (
                <p key={id}>
                  {name}: {alternative.status}. {alternative.browser.join(" · ")}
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

export function RenderingStrategyLab() {
  return (
    <TraceWorkshop<RenderMode>
      label="Rendering strategy lab"
      mission="Open the same product using three rendering strategies"
      instructions="Compare when HTML, product content and the custom control become ready. The ticks are illustrative steps, not milliseconds or benchmark results. Switch strategies to reset the timeline."
      choices={[
        ["csr", "Client-side rendering"],
        ["ssr", "Server-side rendering"],
        ["ssg", "Static generation"],
      ]}
      build={renderingTrace}
      person="asha"
    />
  );
}

export function RegenerationLab() {
  return (
    <TraceWorkshop<RegenerationMode>
      label="Static regeneration lab"
      mission="Update a generated product page when the price changes"
      instructions="Start with the fixed build. Follow three visitors and inspect the saved page. Compare background regeneration and a failed generation under the stated stale-serving policy."
      choices={[
        ["fixed", "Fixed build"],
        ["regenerate", "Regenerate successfully"],
        ["failure", "Regeneration fails"],
      ]}
      build={regenerationTrace}
      person="asha"
    />
  );
}

export function HydrationLab() {
  const [state, setState] = useState(initialHydration);
  const ready = state.phase === "interactive";
  const mismatch = state.phase === "mismatch";
  const clientCount = state.mode === "matched" ? 2 : 3;
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Hydration lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Make existing HTML interactive</span>
        <strong>Read the task count before its custom behavior is ready</strong>
        <p>
          Deliver the markup, attach behavior, then increase the counter. Try the mismatched initial
          value. This is a model of startup phases, not a second React hydration of this handbook.
        </p>
      </div>
      <Choices<HydrationMode>
        label="Initial state"
        choices={[
          ["matched", "Matching initial data"],
          ["mismatch", "Different initial data"],
        ]}
        value={state.mode}
        onChange={(value) => setState(initialHydration(value))}
      />
      <StoryBeat
        person="ravi"
        pose={mismatch ? "worried" : ready ? "happy" : "wait"}
        quote={
          mismatch
            ? "The server displayed 2, but the first client render expects 3. I need to repair the inputs."
            : ready
              ? "The existing content now has interactive behavior."
              : "Readable content and interactive behavior are separate milestones."
        }
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Server snapshot</strong>
          <p>Tasks completed: 2</p>
          <p>Client initial expectation: {clientCount}</p>
        </div>
        <div className="architecture-provider-node">
          <strong>Browser · Counter preview</strong>
          <p>{state.phase === "empty" ? "No markup yet" : "Tasks completed: " + state.count}</p>
          <div className="story-action-row">
            <button
              type="button"
              className={primary}
              disabled={!ready}
              onClick={() => setState(incrementHydrated)}
            >
              Complete one task
            </button>
          </div>
          <p className="core-small core-muted">
            {ready ? "Behavior attached in the model" : "Custom counter unavailable"}
          </p>
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>
          {mismatch
            ? "Initial markup mismatch"
            : ready
              ? "Interactive"
              : state.phase === "html"
                ? "HTML visible · Not interactive"
                : "Waiting for markup"}
        </strong>
        <p>
          {mismatch
            ? "The model refuses activation so you can inspect the problem. Actual React recovery depends on the mismatch."
            : ready
              ? "Matching markup allowed the counter to activate. The local count is not a remote task mutation."
              : state.phase === "html"
                ? "The server content is readable, but the custom counter is disabled until behavior attaches."
                : "Deliver the HTML first; the count is not visible yet."}
        </p>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          disabled={state.phase !== "empty"}
          onClick={() => setState(receiveMarkup)}
        >
          Deliver HTML
        </button>
        <button
          type="button"
          className={primary}
          disabled={state.phase !== "html"}
          onClick={() => setState(attachBehavior)}
        >
          Attach behavior
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => setState(initialHydration(state.mode))}
        >
          Reset
        </button>
      </div>
    </section>
  );
}

export function StreamingDashboardLab() {
  return (
    <TraceWorkshop<StreamingMode>
      label="Streaming dashboard lab"
      mission="Keep TaskSpace useful while the member list is slow"
      instructions="Compare a blocking document with progressive delivery. Then choose the failure path and observe the task list remain available while members recover. Steps are simulated; this is not an actual streamed HTTP response."
      choices={[
        ["blocking", "Wait for all sections"],
        ["stream", "Stream independent sections"],
        ["error", "Stream · Members fail"],
      ]}
      build={streamingTrace}
    />
  );
}

export function ComponentBoundaryLab() {
  return (
    <TraceWorkshop<BoundaryMode>
      label="Component boundary lab"
      mission="Deliver a product description without shipping unnecessary interactive code"
      instructions="Compare a client-heavy tree, a server/client component boundary and isolated interactive islands. Inspect the hypothetical client code allocation and when each control activates."
      choices={[
        ["all-client", "Client-heavy tree"],
        ["split", "Server and Client Components"],
        ["islands", "Interactive islands"],
      ]}
      build={componentBoundaryTrace}
      person="asha"
    />
  );
}

export function NavigationHistoryLab() {
  const [state, setState] = useState(initialNavigation);
  const path = currentRoute(state);
  const list = path.startsWith("/tasks?");
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Navigation history lab">
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Checkpoint 5</span>
        <strong>Return to the correct filter and scroll position after reading a task</strong>
        <p>
          Scroll the simulated list, open its task, then go Back. Compare restoration policies.
          Change the filter with Push or Replace, try Forward, and open a direct URL. This lab uses
          its own history model and does not change the handbook URL or scroll the real page.
        </p>
      </div>
      <Choices
        label="Scroll policy"
        choices={
          [
            ["restore", "Restore entry position"],
            ["top", "Always reset to top"],
          ] as const
        }
        value={state.restore ? "restore" : "top"}
        onChange={(value) => setState(initialNavigation(value === "restore"))}
      />
      <StoryBeat
        person="ravi"
        pose={state.scroll === 480 ? "happy" : "explain"}
        quote="My URL describes the shareable view. Scroll belongs to a particular history entry."
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Simulated address bar</strong>
          <code className="break-all">{path}</code>
          <p>
            {routeTitle(path)} · Scroll position: {state.scroll} CSS pixels
          </p>
        </div>
        <div className="architecture-provider-node">
          <strong>History entries</strong>
          <ol className="min-w-0">
            {state.entries.map((entry, index) => (
              <li key={index} aria-current={index === state.index ? "true" : undefined}>
                <code className="break-all">{entry.path}</code>
                <p>
                  {entry.scroll}px{index === state.index ? " · Current entry" : ""}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          disabled={!list}
          onClick={() => setState((current) => rememberScroll(current, 480))}
        >
          Scroll list to 480px
        </button>
        <button
          type="button"
          className={primary}
          disabled={path === "/tasks/t-1"}
          onClick={() => setState((current) => navigate(current, "/tasks/t-1"))}
        >
          Open task
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => setState((current) => navigate(current, "/tasks?status=done"))}
        >
          Push Done filter
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => setState((current) => navigate(current, "/tasks?status=todo", true))}
        >
          Replace with To-do
        </button>
        <button
          type="button"
          className={secondary}
          disabled={state.index === 0}
          onClick={() => setState((current) => traverse(current, -1))}
        >
          Back
        </button>
        <button
          type="button"
          className={secondary}
          disabled={state.index === state.entries.length - 1}
          onClick={() => setState((current) => traverse(current, 1))}
        >
          Forward
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => setState((current) => directNavigation(current, "/tasks/t-1"))}
        >
          Open direct task URL
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => setState(initialNavigation(state.restore))}
        >
          Reset
        </button>
      </div>
      <div className="story-insight" role="status">
        <strong>{state.status}</strong>
        <p>
          History entry {state.index + 1} of {state.entries.length} · Position {state.scroll}px
        </p>
        <p>
          {state.status === "History position restored"
            ? "Back or Forward reused the saved position for this history entry."
            : state.status === "History visited · Reset to top"
              ? "This policy discarded the saved display position when visiting the entry."
              : state.status === "Current history entry replaced"
                ? "Replace changed the current address without adding a new history entry."
                : state.status === "New history entry pushed"
                  ? "Push added a new entry; Back can return to the previous address."
                  : "The shareable URL and the entry's scroll position are separate."}
        </p>
      </div>
    </section>
  );
}

export function RouteLoadingLab() {
  return (
    <TraceWorkshop<RouteMode>
      label="Route loading lab"
      mission="Load task details without shipping every route up front"
      instructions="Compare eager loading with route splitting. Inspect the simulated module sizes, then choose a failed chunk. Observe the persistent navigation, local error state and successful retry."
      choices={[
        ["eager", "Load all route modules"],
        ["split", "Split details route"],
        ["failure", "Details chunk fails"],
      ]}
      build={routeLoadingTrace}
    />
  );
}
