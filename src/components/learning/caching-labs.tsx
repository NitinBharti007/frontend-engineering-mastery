"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Database, Monitor } from "lucide-react";
import {
  accessLru,
  advanceCacheClock,
  initialHttpCache,
  initialLru,
  initialWorkspaceCache,
  invalidationSnapshot,
  productPrice,
  readHttpProduct,
  readWorkspace,
  staleRefresh,
  workspaceTask,
  type HttpPolicy,
  type InvalidationPolicy,
  type KeyPolicy,
  type RefreshOutcome,
  type TaskKey,
} from "@/lib/caching-lab";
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

const httpPolicies = [
  ["freshness", "Private cache · max-age=30"],
  ["validate", "Private cache · no-cache"],
  ["no-store", "Do not store · no-store"],
] as const;

export function HttpCacheLab() {
  const [policy, setPolicy] = useState<HttpPolicy>("freshness");
  const [state, setState] = useState(initialHttpCache);
  const price = state.displayed === null ? null : productPrice(state.displayed);
  const origin = productPrice(state.revision);
  const age = state.cached ? state.clock - state.cached.validatedAt : null;
  const hit = state.outcome === "Fresh cache hit";
  const hasResponse = state.displayed !== null;
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="HTTP cache lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Reopen the keyboard product</span>
        <strong>Will Asha see the new price or reuse the saved response?</strong>
        <p>
          Open the product twice, change the origin price, and open it again before and after 30
          seconds. Switch policies to reset the experiment. All times and network outcomes are
          simulated; this does not change your browser cache.
        </p>
      </div>
      <Choices
        label="Response cache policy"
        choices={httpPolicies}
        value={policy}
        onChange={(value) => {
          setPolicy(value);
          setState(initialHttpCache());
        }}
      />
      <StoryBeat
        person="asha"
        pose={price !== null && price !== origin ? "worried" : hasResponse ? "happy" : "think"}
        quote={
          price !== null && price !== origin
            ? "My saved product still shows the old price. Freshness is not proof of a new price."
            : "I want to reopen the product quickly without downloading the same body again."
        }
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <Monitor size={22} aria-hidden="true" />
          <strong>Browser · Keyboard</strong>
          <p>Displayed price: {price === null ? "Not loaded" : "₹" + price}</p>
          <p>
            Stored response:{" "}
            {state.cached
              ? "Revision " + state.cached.revision + " · Age " + age + " seconds"
              : "None"}
          </p>
          <p>Clock: {state.clock} seconds</p>
        </div>
        {hasResponse && !hit && (
          <>
            <div className="architecture-provider-arrow">
              <ArrowDown size={20} aria-hidden="true" />
              <span>
                GET /products/p-42
                {state.sentTag ? " · If-None-Match: " + state.sentTag : " · No validator"}
              </span>
            </div>
            <div className="architecture-provider-arrow">
              <ArrowUp size={20} aria-hidden="true" />
              <span>
                {state.outcome === "304 Not Modified"
                  ? "304 · Reuse saved body"
                  : "200 · New representation body"}
              </span>
            </div>
          </>
        )}
        {hit && <p>Local reuse only · No request sent to the origin for this read.</p>}
        <div className="architecture-provider-node">
          <Database size={22} aria-hidden="true" />
          <strong>Origin product service</strong>
          <p>Current price: ₹{origin}</p>
          <p>Entity tag: &quot;product-v{state.revision}&quot;</p>
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>{state.outcome}</strong>
        <p>
          Origin reads: {state.requests} · Product bodies transferred: {state.bodies}
        </p>
        <p>
          <strong>Why the last read behaved this way: </strong>
          {state.outcome === "Ready to load"
            ? "There is no displayed response yet. Predict what will happen when you open the product."
            : state.outcome === "Fresh cache hit"
              ? "The saved response was fresh at the time of the read, so no origin request or body transfer was needed."
              : state.outcome === "304 Not Modified"
                ? "The origin confirmed the stored entity tag still matches. A request occurred, but the saved body was reused."
                : state.sentTag
                  ? "The stored entity tag no longer matches the origin. The new response body replaced the stored representation."
                  : policy === "no-store"
                    ? "The model fetched the response but did not retain a copy for future reuse."
                    : "No saved representation was available, so the model fetched and stored a new response."}
        </p>
        {price !== null && price !== origin && (
          <p>
            The displayed price differs from the origin now. A previous successful read does not
            guarantee that the displayed value remains current. Open the product again to observe
            the selected policy.
          </p>
        )}
        <p>
          {policy === "no-store"
            ? "The model does not retain a response for a later read."
            : policy === "validate"
              ? "Every reuse checks with the origin."
              : "A response younger than 30 seconds can be reused without checking."}
        </p>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={primary}
          onClick={() => setState((current) => readHttpProduct(current, policy))}
        >
          Open product
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => setState((current) => advanceCacheClock(current, 30))}
        >
          Advance 30 seconds
        </button>
        <button
          type="button"
          className={secondary}
          disabled={state.revision === 2}
          onClick={() => setState((current) => ({ ...current, revision: 2 }))}
        >
          Change origin price
        </button>
        <button type="button" className={secondary} onClick={() => setState(initialHttpCache())}>
          Reset
        </button>
      </div>
    </section>
  );
}

const refreshOutcomes = [
  ["success", "Background refresh succeeds"],
  ["failure", "Background refresh fails"],
] as const;
const refreshSteps = ["Empty", "First read", "Revisit", "Refresh settles", "Later revisit"];

export function StaleRefreshLab() {
  const [outcome, setOutcome] = useState<RefreshOutcome>("success");
  const [step, setStep] = useState(0);
  const state = staleRefresh(outcome, step);
  const visible = state.visible;
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Stale refresh lab">
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Checkpoint 3</span>
        <strong>Let Ravi read the task while an update is being checked</strong>
        <p>
          Step through the first visit, a return at 20 seconds, and background refresh. Choose the
          failure path to see why keeping old data forever is unsafe. Our application uses a
          10-second freshness window and a 45-second maximum display age.
        </p>
      </div>
      <Choices
        label="Refresh outcome"
        choices={refreshOutcomes}
        value={outcome}
        onChange={(value) => {
          setOutcome(value);
          setStep(0);
        }}
      />
      <StoryProgress current={step} labels={refreshSteps} />
      <StoryBeat
        person="ravi"
        pose={step >= 3 && outcome === "failure" ? "worried" : step === 2 ? "wait" : "happy"}
        quote={
          step === 2
            ? "I can keep reading the old task while the current one loads."
            : step === 4 && visible === null
              ? "The maximum display age has passed. I need a successful reload."
              : "The interface must tell me whether its saved data is still trustworthy."
        }
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>TaskSpace · Design task API</strong>
          <p>
            {visible === null
              ? "No task displayed"
              : "Status: " + (visible === 1 ? "todo" : "done") + " · Revision " + visible}
          </p>
          <p>{state.status}</p>
        </div>
        <div className="architecture-provider-node">
          <Database size={20} aria-hidden="true" />
          <strong>Authoritative task service</strong>
          <p>
            Status: {state.origin === 1 ? "todo" : "done"} · Revision {state.origin}
          </p>
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>{state.status}</strong>
        <p>
          Simulated time: {state.time} seconds · Reads started: {state.reads}
        </p>
        <p>
          {step === 0
            ? "Nothing has been cached yet."
            : "Time since last successful read: " +
              (state.time - (step >= 3 && outcome === "success" ? 21 : 0)) +
              " seconds. Fresh for 10 seconds; maximum display age 45 seconds."}
        </p>
        <p>
          {step === 4
            ? "This final snapshot is before the next network attempt."
            : step === 2
              ? "The cached representation is stale, but this read-only view may display it."
              : "Freshness and maximum display age are separate application decisions."}
        </p>
      </div>
      <StepControls step={step} last={4} onChange={setStep} />
    </section>
  );
}

const keyPolicies = [
  ["unsafe", "Resource-only key"],
  ["scoped", "Workspace-scoped key"],
] as const;

export function CacheKeyLab() {
  const [policy, setPolicy] = useState<KeyPolicy>("unsafe");
  const [state, setState] = useState(initialWorkspaceCache);
  const mismatch = state.workspace !== null && state.title !== workspaceTask(state.workspace);
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Cache key lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Prevent cross-workspace data reuse</span>
        <strong>Two workspaces both have a task called t-1</strong>
        <p>
          Open Alpha, then Beta with the resource-only key. Predict whether Beta receives its own
          task. Choose the scoped key and repeat. These are fictional records in an isolated local
          simulation, not real user or tenant data.
        </p>
      </div>
      <Choices
        label="Key strategy"
        choices={keyPolicies}
        value={policy}
        onChange={(value) => {
          setPolicy(value);
          setState(initialWorkspaceCache());
        }}
      />
      <div className="story-action-row">
        <button
          type="button"
          className={primary}
          onClick={() => setState((current) => readWorkspace(current, policy, "alpha"))}
        >
          Open Alpha task
        </button>
        <button
          type="button"
          className={primary}
          onClick={() => setState((current) => readWorkspace(current, policy, "beta"))}
        >
          Open Beta task
        </button>
      </div>
      <StoryBeat
        person="ravi"
        pose={mismatch ? "worried" : state.workspace ? "happy" : "think"}
        quote={
          mismatch
            ? "The key collided. Beta must never receive Alpha's task from the cache."
            : "The key must identify the data and the authority scope, not just the task ID."
        }
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Current workspace</strong>
          <p>{state.workspace ?? "Select a workspace"}</p>
          <p>Lookup key: {state.key ?? "None"}</p>
          <p>Displayed task: {state.title ?? "Not loaded"}</p>
        </div>
        <div className="architecture-provider-node">
          <strong>Application cache entries</strong>
          {Object.keys(state.entries).length === 0 && <p>Empty</p>}
          {Object.entries(state.entries).map(([key, title]) => (
            <div key={key}>
              <code className="break-all">{key}</code>
              <p>{title}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>
          {mismatch ? "Wrong workspace data" : state.title ? "Correct workspace data" : "Ready"}
        </strong>
        <p>
          {state.title ? (state.hit ? "Cache hit" : "Cache miss") : "No lookup"} · Origin reads:{" "}
          {state.reads}
        </p>
        <p>
          {mismatch && state.workspace
            ? "Expected task: " +
              workspaceTask(state.workspace) +
              ". The reused key returned another workspace's record."
            : state.workspace
              ? state.hit
                ? "This lookup reused the stored entry instead of reading the origin."
                : "This lookup stored a new entry under the selected key."
              : "Open a task to compare the requested record with the cached record."}
        </p>
        <p>Workspace scoping is necessary here, but never replaces server authorization.</p>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          onClick={() => setState(initialWorkspaceCache())}
        >
          Reset
        </button>
      </div>
    </section>
  );
}

const invalidationPolicies = [
  ["detail", "Invalidate task details only"],
  ["affected", "Invalidate all affected queries"],
] as const;
const invalidationSteps = ["Cached board", "Write accepted", "Invalidate", "Refetch"];

export function CacheInvalidationLab() {
  const [policy, setPolicy] = useState<InvalidationPolicy>("detail");
  const [step, setStep] = useState(0);
  const state = invalidationSnapshot(policy, step);
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="TaskSpace invalidation lab">
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Checkpoint 3</span>
        <strong>Move Design task API to Done without leaving a contradictory board</strong>
        <p>
          Step through an accepted write, mark cached queries invalid, and refetch them. First
          invalidate only the details; then compare every affected query. Members are unrelated and
          should not be reloaded.
        </p>
      </div>
      <Choices
        label="Invalidation scope"
        choices={invalidationPolicies}
        value={policy}
        onChange={(value) => {
          setPolicy(value);
          setStep(0);
        }}
      />
      <StoryProgress current={step} labels={invalidationSteps} />
      <StoryBeat
        person="ravi"
        pose={step === 3 && state.staleCount === 0 ? "happy" : "think"}
        quote={
          step === 1
            ? "The server accepted my move, but each saved query still contains its old result."
            : step === 2
              ? "Invalidation marks a saved result untrustworthy. It is not a new server read yet."
              : "I need all representations of this task to agree after recovery."
        }
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <Database size={20} aria-hidden="true" />
          <strong>Server task t-1</strong>
          <p>{state.origin}</p>
        </div>
        {state.rows.map((row) => (
          <div className="architecture-provider-node" key={row.label}>
            <div className="core-row core-between core-wrap">
              <strong>{row.label}</strong>
              <span className="core-small core-muted">
                {row.invalidated ? "Invalidated" : row.outdated ? "Outdated" : "Matches origin"}
              </span>
            </div>
            <p>{row.value}</p>
          </div>
        ))}
      </div>
      <div className="story-insight" role="status">
        <strong>{state.staleCount} outdated cached view(s)</strong>
        <p>Additional reads after invalidation: {state.refreshes}</p>
        <p>
          {step === 3 && state.staleCount > 0
            ? "The details are correct, but the old board and search results contradict them."
            : step === 3
              ? "All affected views agree. The member result was retained."
              : "The example distinguishes a confirmed write, invalidation and refetch."}
        </p>
      </div>
      <StepControls step={step} last={3} onChange={setStep} />
    </section>
  );
}

const taskKeys: TaskKey[] = ["A", "B", "C"];

export function CacheEvictionLab() {
  const [state, setState] = useState(initialLru);
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Cache eviction lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Keep memory bounded</span>
        <strong>Only two task previews fit in our cache</strong>
        <p>
          Open A, B, A, then C. Predict which preview gets evicted. The slots are ordered from least
          recently used to most recently used. These are two simulated entries, not a measurement of
          browser memory.
        </p>
      </div>
      <div className="story-choice-grid" role="group" aria-label="Open a task preview">
        {taskKeys.map((key) => (
          <button
            key={key}
            type="button"
            className={secondary}
            onClick={() => setState((current) => accessLru(current, key))}
          >
            Open task {key}
          </button>
        ))}
      </div>
      <StoryBeat
        person="ravi"
        pose={state.evicted ? "explain" : "think"}
        quote="Reading an existing preview makes it recently used. I remove the oldest unused one."
      />
      <div className="web-flow-detail">
        <div className="story-choice-grid">
          {[0, 1].map((index) => (
            <div className="architecture-provider-node" key={index}>
              <strong>Slot {index + 1}</strong>
              <p>{state.entries[index] ? "Task " + state.entries[index] : "Empty"}</p>
            </div>
          ))}
        </div>
        <p>Eviction order: least recently used first.</p>
      </div>
      <div className="story-insight" role="status">
        <strong>
          {state.last
            ? (state.hit ? "Cache hit" : "Cache miss") + " · Task " + state.last
            : "Ready"}
        </strong>
        <p>
          Hits: {state.hits} · Misses: {state.misses}
        </p>
        <p>{state.evicted ? "Evicted task " + state.evicted : "No entry evicted"}</p>
        <p>
          {state.evicted
            ? "Task " + state.evicted + " was least recently used before the new entry arrived."
            : state.hit
              ? "Task " + state.last + " moved to the most recently used position."
              : state.last
                ? "The new preview fits in an empty slot."
                : "Open a preview to fill the first slot."}
        </p>
      </div>
      <div className="story-action-row">
        <button type="button" className={secondary} onClick={() => setState(initialLru())}>
          Reset
        </button>
      </div>
    </section>
  );
}
