"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  aggregateSeries,
  anchorCorrection,
  createFeed,
  feedReducer,
  filterPlan,
  fixedWindow,
  indexAt,
  offsets,
  pageWindow,
  paginationPlan,
  readings,
  retentionPlan,
  rowHeight,
  viewportHeight,
  type FeedAction,
  type ListMode,
  type Query,
  type Task,
} from "@/lib/large-datasets-lab";
import { StoryBeat } from "./learning-story";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";

function Workshop({
  label,
  title,
  instructions,
  children,
}: {
  label: string;
  title: string;
  instructions: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={label}>
      <div className="story-mission">
        <span className="eyebrow">Large datasets · Guided experiment</span>
        <strong>{title}</strong>
        <p>{instructions}</p>
      </div>
      {children}
    </section>
  );
}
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
    <div role="group" aria-label={label} className="story-choice-grid">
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
function Reset({ onReset }: { onReset: () => void }) {
  return (
    <div className="story-action-row">
      <button type="button" className={secondary} onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
function Result({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      <strong>{title}</strong>
      {children}
    </div>
  );
}
function Rows({ rows }: { rows: readonly Task[] }) {
  return (
    <div className="architecture-provider-node" role="list" aria-label="Returned tasks">
      {rows.map((row) => (
        <div role="listitem" key={row.id}>
          <strong>
            {row.id} · {row.title}
          </strong>
          <p>
            Created: {row.created} · {row.open ? "Open" : "Done"}
          </p>
        </div>
      ))}
    </div>
  );
}
function Arrow({ up = false, children }: { up?: boolean; children: ReactNode }) {
  return (
    <div className="architecture-provider-arrow">
      {up ? <ArrowUp aria-hidden="true" size={20} /> : <ArrowDown aria-hidden="true" size={20} />}
      <span>{children}</span>
    </div>
  );
}

export function DatasetFilterLab() {
  const [mode, setMode] = useState<"client" | "server">("client");
  const [query, setQuery] = useState<Query>("all");
  const plan = filterPlan(query, mode);
  return (
    <Workshop
      label="Dataset filtering lab"
      title="Find relevant tasks before rendering them"
      instructions="Choose a query and decide where filtering happens. Both strategies use the same authorized fictional records and return the first three matches in deterministic newest-first order. This is a local simulation; it does not send requests."
    >
      <Choices
        label="Filtering location"
        choices={[
          ["client", "Filter in browser"],
          ["server", "Filter on server"],
        ]}
        value={mode}
        onChange={setMode}
      />
      <Choices
        label="Task query"
        choices={[
          ["all", "All tasks"],
          ["open", "Open tasks"],
          ["done", "Done tasks"],
        ]}
        value={query}
        onChange={setQuery}
      />
      <StoryBeat
        person="asha"
        pose="think"
        quote="I want the newest tasks that match my filter, not just matches from an arbitrary page."
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Browser</strong>
          <p>
            {mode === "client"
              ? "Receive the authorized dataset, filter locally and take the first three."
              : "Send the filter, deterministic sort and requested page size."}
          </p>
        </div>
        <Arrow>Query · {query}</Arrow>
        <div className="architecture-provider-node">
          <strong>Authorized data source</strong>
          <p>
            {plan.sourceCount} source records · {plan.matches} matches
          </p>
          <p>
            {mode === "server"
              ? "Filter and sort before taking the page."
              : "Return all eight authorized records for local work."}
          </p>
        </div>
        <Arrow up>{plan.transferred} records transferred</Arrow>
        <Rows rows={plan.rows} />
      </div>
      <Result title={"Transferred records: " + plan.transferred}>
        <p>
          {plan.matches} matching tasks; {plan.rows.length} shown. Equal creation values use task ID
          as a tie-breaker.
        </p>
        <p>
          Compared with client filtering:{" "}
          {filterPlan(query, "client").transferred - plan.transferred} fewer records transferred.
        </p>
      </Result>
      <Reset
        onReset={() => {
          setMode("client");
          setQuery("all");
        }}
      />
    </Workshop>
  );
}

export function CursorPaginationLab() {
  const [mode, setMode] = useState<"offset" | "cursor">("offset");
  const [change, setChange] = useState<"insert" | "delete" | "unchanged">("insert");
  const [step, setStep] = useState(0);
  const plan = paginationPlan(change, mode);
  const first = plan.first.map((row) => row.id).join(", ");
  const second = plan.second.map((row) => row.id).join(", ");
  return (
    <Workshop
      label="Cursor pagination lab"
      title="Keep browsing when the task collection changes"
      instructions="Read page one, change the collection, then read page two. Predict whether counting positions or using the last item's ordered key repeats or skips a task. The model has eight initial records and pages of three."
    >
      <Choices
        label="Page strategy"
        choices={[
          ["offset", "Offset pagination"],
          ["cursor", "Cursor pagination"],
        ]}
        value={mode}
        onChange={(value) => {
          setMode(value);
          setStep(0);
        }}
      />
      <Choices
        label="Between pages"
        choices={[
          ["insert", "Insert newest task"],
          ["delete", "Delete first task"],
          ["unchanged", "No change"],
        ]}
        value={change}
        onChange={(value) => {
          setChange(value);
          setStep(0);
        }}
      />
      <StoryBeat
        person="ravi"
        pose={step === 2 && plan.duplicates.length ? "worried" : "explain"}
        quote={
          step === 0
            ? "Read the first three tasks."
            : step === 1
              ? "The collection may change before the next request."
              : "Compare page two with the expected next records."
        }
      />
      <div className="architecture-provider-node">
        <strong>Page 1 · {first}</strong>
        <p>
          Boundary key: created {plan.first[2].created}, ID {plan.first[2].id}
        </p>
        {step >= 1 && (
          <p>
            Collection now contains {plan.updatedCount} tasks.{" "}
            {change === "insert"
              ? "Task 9 was inserted ahead of page one."
              : change === "delete"
                ? "Task 8 was removed."
                : "No mutation occurred."}
          </p>
        )}
      </div>
      {step === 2 && (
        <div className="architecture-provider-node">
          <strong>Page 2 · {second}</strong>
          <p>
            {mode === "offset"
              ? "Skip three current rows."
              : "Continue strictly after the last ordered key."}
          </p>
        </div>
      )}
      <Result
        title={
          step === 0
            ? "First page ready"
            : step === 1
              ? "Collection changed"
              : "Second page: " + second
        }
      >
        {step === 2 ? (
          <p>
            Duplicates: {plan.duplicates.length ? plan.duplicates.join(", ") : "none"} · Missing
            expected next-page tasks:{" "}
            {plan.missingExpected.length ? plan.missingExpected.join(", ") : "none"}. A cursor is
            not a snapshot guarantee.
          </p>
        ) : (
          <p>Use Next step to reveal the consequence.</p>
        )}
      </Result>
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
          disabled={step === 2}
          onClick={() => setStep(step + 1)}
        >
          Next step
        </button>
      </div>
    </Workshop>
  );
}

export function ProgressiveFeedLab() {
  const [state, setState] = useState(createFeed);
  const act = (action: FeedAction) => setState((current) => feedReducer(current, action));
  return (
    <Workshop
      label="Progressive feed lab"
      title="Load more tasks without repeating or mixing results"
      instructions="Start a request, deliver it, and load more. Try requesting twice, failing and retrying a page, or switching the query while a request is pending. Deliver the saved old response to test the generation guard. All responses are deterministic local fixtures."
    >
      <StoryBeat
        person="asha"
        pose={
          state.failed ? "worried" : state.exhausted ? "happy" : state.pending ? "wait" : "think"
        }
        quote={
          state.failed
            ? "I should keep my current tasks and retry this page."
            : state.exhausted
              ? "There are no more results for this query."
              : "Keep my visible tasks when loading the next page."
        }
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Browser · {state.query === "all" ? "All tasks" : "Open tasks"}</strong>
          <p>
            Generation: {state.generation} · Loaded tasks: {state.rows.length}
          </p>
          <p>
            {state.rows.length
              ? state.rows.map((id) => "Task " + id).join(" · ")
              : "No accepted tasks yet"}
          </p>
        </div>
        <Arrow>
          {state.pending
            ? "Request " + state.pending.id + " · page " + (state.pending.page + 1)
            : "No request in flight"}
        </Arrow>
        <div className="architecture-provider-node">
          <strong>Response fixture</strong>
          <p>
            Next page index: {state.page} ·{" "}
            {state.exhausted ? "End of results" : "More results possible"}
          </p>
          <p>
            {state.old
              ? "Old request " + state.old.id + " saved for late delivery"
              : "No saved old request"}
          </p>
        </div>
        <Arrow up>{state.pending ? "Choose deliver or fail" : "Await next action"}</Arrow>
      </div>
      <Result title={state.message}>
        <p>
          Only the matching request and query generation can advance the cursor. Repeated task IDs
          are merged.
        </p>
      </Result>
      <div className="story-action-row">
        <button type="button" className={primary} onClick={() => act("load")}>
          {state.failed ? "Retry page" : "Load more"}
        </button>
        <button
          type="button"
          className={secondary}
          disabled={!state.pending}
          onClick={() => act("resolve")}
        >
          Deliver response
        </button>
        <button
          type="button"
          className={secondary}
          disabled={!state.pending}
          onClick={() => act("fail")}
        >
          Fail request
        </button>
        <button type="button" className={secondary} onClick={() => act("switch")}>
          Switch query
        </button>
        <button
          type="button"
          className={secondary}
          disabled={!state.old}
          onClick={() => act("old")}
        >
          Deliver old response
        </button>
        <button type="button" className={secondary} onClick={() => act("reset")}>
          Reset
        </button>
      </div>
    </Workshop>
  );
}

export function FixedVirtualListLab() {
  const [mode, setMode] = useState<ListMode>("all");
  const [scrollTop, setScrollTop] = useState(0);
  const [overscan, setOverscan] = useState("2");
  const viewport = useRef<HTMLDivElement>(null);
  const total = mode === "all" || mode === "window" ? 200 : 10000;
  const range = fixedWindow(total, scrollTop, Number(overscan));
  const paged = mode === "page";
  const page = pageWindow(total, Math.floor(scrollTop / viewportHeight));
  const visibleStart = paged ? page.start : range.visibleStart;
  const visibleEnd = paged ? page.end : range.visibleEnd;
  const start = mode === "all" ? 0 : paged ? visibleStart : range.start;
  const end = mode === "all" ? total : paged ? visibleEnd : range.end;
  function move(offset: number) {
    const next = paged
      ? pageWindow(total, offset / viewportHeight).page * viewportHeight
      : fixedWindow(total, offset, 0).offset;
    if (viewport.current && !paged) viewport.current.scrollTop = next;
    setScrollTop(next);
  }
  function select(value: ListMode) {
    if (viewport.current) viewport.current.scrollTop = 0;
    setScrollTop(0);
    setMode(value);
  }
  return (
    <Workshop
      label="Fixed virtual list lab"
      title="Scroll thousands of tasks without mounting thousands of rows"
      instructions="Start with 200 real Document Object Model rows. Switch to the same virtual list or to 10,000 logical tasks. Scroll the list or use the navigation buttons. Compare overscan and the accessible paged alternative. This is a real local rendering experiment, not a timing benchmark."
    >
      <Choices
        label="Rendering mode"
        choices={[
          ["all", "Render all 200"],
          ["window", "Virtualize 200"],
          ["large", "Virtualize 10,000"],
          ["page", "Paged 10,000"],
        ]}
        value={mode}
        onChange={select}
      />
      <Choices
        label="Overscan rows"
        choices={[
          ["0", "No overscan"],
          ["2", "2 extra rows"],
          ["8", "8 extra rows"],
        ]}
        value={overscan}
        onChange={setOverscan}
      />
      <StoryBeat
        person="ravi"
        pose={mode === "all" ? "think" : "happy"}
        quote="Keep the scrollable extent, but create only the rows that the reader needs now."
      />
      <div className="architecture-provider-node">
        <strong>{total.toLocaleString("en-US")} logical tasks</strong>
        <div
          ref={viewport}
          role="region"
          aria-label="Task list viewport"
          tabIndex={0}
          onScroll={(event) => {
            if (!paged) setScrollTop(event.currentTarget.scrollTop);
          }}
          style={{
            height: viewportHeight,
            overflowY: "auto",
            overflowX: "auto",
            overflowAnchor: "none",
            scrollBehavior: "auto",
            position: "relative",
            minWidth: 0,
            outlineOffset: 2,
            background: "var(--background)",
            borderRadius: 4,
          }}
        >
          <div
            role="list"
            aria-label="Task rows"
            style={{ height: paged ? viewportHeight : range.totalHeight, position: "relative" }}
          >
            {Array.from({ length: end - start }, (_, offset) => {
              const index = start + offset;
              return (
                <div
                  data-dataset-row
                  role="listitem"
                  aria-posinset={index + 1}
                  aria-setsize={total}
                  key={index}
                  style={{
                    position: "absolute",
                    top: (paged ? offset : index) * rowHeight,
                    height: rowHeight,
                    width: "100%",
                    boxSizing: "border-box",
                    transitionProperty: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 4,
                    padding: "0 8px",
                    borderBottom: "1px solid var(--border)",
                    fontSize: 12,
                  }}
                >
                  <span>Task {index + 1}</span>
                  <span>{index % 2 === 0 ? "Open" : "Done"}</span>
                </div>
              );
            })}
          </div>
        </div>
        <p>
          Use a mouse wheel, touch or keyboard on the labeled scroll area. In paged mode, use
          Previous page and Next page. Rows are read-only and focus stays on stable controls.
        </p>
      </div>
      <div className="story-insight" data-testid="virtual-list-summary">
        <strong>Mounted rows: {end - start}</strong>
        <p>
          Visible tasks: {visibleStart + 1}–{visibleEnd} · Mounted task range: {start + 1}–{end}
        </p>
        <p>
          {total - (end - start)} logical rows are not mounted.{" "}
          {mode === "all"
            ? "Every logical row has a DOM row."
            : "The other records can remain in data without needing a DOM row."}
        </p>
        <p>
          {paged
            ? "Page size: six records."
            : "Logical scroll height: " +
              range.totalHeight +
              " CSS pixels · each row: 40 CSS pixels."}{" "}
          {paged
            ? "No giant scrolling surface needed."
            : "Overscan keeps nearby rows mounted outside the visible area."}
        </p>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          disabled={scrollTop === 0}
          onClick={() => move(Math.max(0, scrollTop - viewportHeight))}
        >
          Previous page
        </button>
        <button
          type="button"
          className={primary}
          disabled={visibleEnd === total}
          onClick={() => move(scrollTop + viewportHeight)}
        >
          Next page
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => move(paged ? Math.floor(99 / 6) * viewportHeight : 99 * rowHeight)}
        >
          Go to task 100
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => move(paged ? page.lastPage * viewportHeight : range.totalHeight)}
        >
          Go to end
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            select("all");
            setOverscan("2");
          }}
        >
          Reset
        </button>
      </div>
    </Workshop>
  );
}

export function VariableHeightLab() {
  const [policy, setPolicy] = useState<"jump" | "anchor">("jump");
  const [result, setResult] = useState<{
    before: number;
    after: number;
    scroll: number;
    first: number;
    delta: number;
  } | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  function reset() {
    const root = viewport.current;
    if (root) {
      const first = root.querySelector<HTMLElement>("[data-height-row]");
      if (first) first.style.height = "40px";
      root.scrollTop = 0;
    }
    setResult(null);
  }
  function run() {
    const root = viewport.current;
    if (!root) return;
    const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-height-row]"));
    if (rows.length !== 8) return;
    rows[0].style.height = "40px";
    const before = rows.map((row) => row.offsetHeight);
    const anchorIndex = 3;
    const start = offsets(before)[anchorIndex];
    root.scrollTop = start;
    rows[0].style.height = "80px";
    const after = rows.map((row) => row.offsetHeight);
    const correction = anchorCorrection(before, after, anchorIndex, start);
    root.scrollTop = policy === "anchor" ? correction.correctedScrollTop : start;
    const scroll = root.scrollTop;
    setResult({
      before: start,
      after: offsets(after)[anchorIndex],
      scroll,
      first: indexAt(after, scroll) + 1,
      delta: correction.delta,
    });
  }
  return (
    <Workshop
      label="Variable height lab"
      title="Measure an expanded row and preserve the reader's position"
      instructions="The demo scrolls Task 4 to the top, then expands Task 1 above it from 40 to 80 CSS pixels. Native scroll anchoring is intentionally disabled only in this sample. Compare leaving scrollTop unchanged with correcting it using actual row height measurements."
    >
      <Choices
        label="Scroll correction"
        choices={[
          ["jump", "Leave offset unchanged"],
          ["anchor", "Preserve Task 4 anchor"],
        ]}
        value={policy}
        onChange={(value) => {
          reset();
          setPolicy(value);
        }}
      />
      <StoryBeat
        person="asha"
        pose={result ? (result.first === 4 ? "happy" : "worried") : "wait"}
        quote="I am reading Task 4. Expanding content above me should not move my reading position."
      />
      <div className="architecture-provider-node">
        <strong>Measured sample · eight rows</strong>
        <div
          role="region"
          aria-label="Variable height viewport"
          tabIndex={0}
          ref={viewport}
          style={{
            height: 160,
            overflowY: "auto",
            overflowAnchor: "none",
            scrollBehavior: "auto",
            minWidth: 0,
            background: "var(--background)",
            borderRadius: 4,
          }}
        >
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              data-height-row
              style={{
                height: index === 0 && result ? 80 : 40,
                boxSizing: "border-box",
                transitionProperty: "none",
                display: "flex",
                alignItems: "center",
                padding: "0 8px",
                borderBottom: "1px solid var(--border)",
                background: index === 3 ? "var(--accent)" : undefined,
                color: index === 3 ? "var(--accent-foreground)" : undefined,
                fontSize: 12,
              }}
            >
              Task {index + 1}
              {index === 3 ? " · reading anchor" : index === 0 && result ? " · expanded" : ""}
            </div>
          ))}
        </div>
        <p>
          Every row starts at 40 CSS pixels. The first row grows by 40 pixels. The anchor is a task
          identity, not merely its numerical scroll offset.
        </p>
      </div>
      <Result title={result ? "First visible row: Task " + result.first : "Ready to measure"}>
        {result ? (
          <p>
            Measured Task 4 offset: {result.before}px → {result.after}px · Delta: {result.delta}px ·
            Actual scrollTop: {result.scroll}px.
          </p>
        ) : (
          <p>Predict the new anchor offset, then run.</p>
        )}
        {result && (
          <p>
            {result.first === 4
              ? "The reader kept Task 4 in view."
              : "The earlier row expanded and displaced the reader's original anchor."}
          </p>
        )}
      </Result>
      <div className="story-action-row">
        <button type="button" className={primary} onClick={run}>
          Run experiment
        </button>
        <button type="button" className={secondary} onClick={reset}>
          Reset
        </button>
      </div>
    </Workshop>
  );
}

type WorkerResult = { scanned: number; count: number; first: number[]; elapsed: number };
export function DatasetWorkerLab() {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [result, setResult] = useState<WorkerResult | null>(null);
  const [clicks, setClicks] = useState(0);
  const workerRef = useRef<Worker | null>(null);
  useEffect(
    () => () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    },
    [],
  );
  function stop() {
    workerRef.current?.terminate();
    workerRef.current = null;
    setResult(null);
    setStatus("idle");
  }
  function run() {
    stop();
    try {
      const worker = new Worker("/learning/dataset-worker.js");
      workerRef.current = worker;
      setStatus("running");
      worker.onmessage = (event: MessageEvent<WorkerResult>) => {
        if (workerRef.current !== worker) return;
        setResult(event.data);
        setStatus("done");
        worker.terminate();
        workerRef.current = null;
      };
      function workerFailed() {
        if (workerRef.current !== worker) return;
        worker.terminate();
        workerRef.current = null;
        setStatus("error");
      }
      worker.onerror = workerFailed;
      worker.onmessageerror = workerFailed;
      worker.postMessage("run");
    } catch {
      workerRef.current?.terminate();
      workerRef.current = null;
      setStatus("error");
    }
  }
  return (
    <Workshop
      label="Dataset worker lab"
      title="Perform bounded filtering and sorting away from the main thread"
      instructions="Start a real same-origin browser Web Worker. It generates 100,000 fictional records, filters even task IDs, sorts by priority and ID, and sends back only a small summary. Try the independent counter. Results and measured duration are local to this browser; completion can be too quick to interact during a run."
    >
      <StoryBeat
        person="ravi"
        pose={
          status === "running"
            ? "wait"
            : status === "done"
              ? "happy"
              : status === "error"
                ? "worried"
                : "think"
        }
        quote="Move suitable computation away from the interface thread, then send back only what the interface needs."
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Main thread · Interface</strong>
          <p>Independent counter: {clicks}</p>
          <p>Handles controls and displays summary.</p>
        </div>
        <Arrow>Start fixed work with postMessage</Arrow>
        <div className="architecture-provider-node">
          <strong>Worker thread</strong>
          <p>
            {status === "running"
              ? "Filtering and sorting"
              : status === "done"
                ? "Computation finished"
                : status === "error"
                  ? "Worker unavailable"
                  : "Waiting for start"}
          </p>
          <p>Generates local records; does not manipulate the page.</p>
        </div>
        <Arrow up>Small result message</Arrow>
      </div>
      <Result
        title={
          status === "done" && result
            ? "Matched records: " + result.count.toLocaleString("en-US")
            : status === "running"
              ? "Worker running"
              : status === "error"
                ? "Worker unavailable · try again"
                : "Ready to run"
        }
      >
        {result ? (
          <p>
            Scanned: {result.scanned.toLocaleString("en-US")} · First IDs: {result.first.join(", ")}{" "}
            · Worker computation: {result.elapsed.toFixed(1)} ms. Excludes startup and result
            delivery.
          </p>
        ) : (
          <p>
            Worker startup and message overhead also matter. This is not a main-thread speed
            comparison.
          </p>
        )}
      </Result>
      <div className="story-action-row">
        <button type="button" className={primary} disabled={status === "running"} onClick={run}>
          Run worker
        </button>
        <button type="button" className={secondary} onClick={() => setClicks((value) => value + 1)}>
          Increment counter
        </button>
        <button type="button" className={secondary} disabled={status !== "running"} onClick={stop}>
          Cancel worker
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            stop();
            setClicks(0);
          }}
        >
          Reset
        </button>
      </div>
    </Workshop>
  );
}

export function ChartAggregationLab() {
  const [mode, setMode] = useState<"raw" | "mean" | "range">("raw");
  const buckets = aggregateSeries(readings, 4);
  const values =
    mode === "raw"
      ? readings.map((value, index) => ({
          label: String(index + 1),
          min: value,
          max: value,
          mean: value,
        }))
      : buckets.map((bucket) => ({ ...bucket, label: bucket.start + "–" + bucket.end }));
  const barWidth = 260 / values.length;
  return (
    <Workshop
      label="Chart aggregation lab"
      title="Reduce chart points without hiding important peaks"
      instructions="Inspect 12 fictional latency samples. Group every four samples. Compare averages alone with minimum–maximum ranges that preserve the peak. The real chart draws a small local SVG; aggregation is deterministic."
    >
      <Choices
        label="Chart representation"
        choices={[
          ["raw", "All 12 samples"],
          ["mean", "3 averages"],
          ["range", "3 ranges and averages"],
        ]}
        value={mode}
        onChange={setMode}
      />
      <StoryBeat
        person="ravi"
        pose={mode === "mean" ? "worried" : "explain"}
        quote="Averages can hide a brief spike. Choose the aggregation that answers the user's question."
      />
      <div className="architecture-provider-node">
        <strong>Latency · milliseconds · common 0–30 scale</strong>
        <svg viewBox="0 0 300 150" style={{ width: "100%", maxWidth: 480 }} aria-hidden="true">
          {[0, 10, 20, 30].map((value) => (
            <g key={value}>
              <line
                x1="30"
                y1={120 - value * 3.5}
                x2="290"
                y2={120 - value * 3.5}
                stroke="currentColor"
                strokeOpacity=".16"
              />
              <text x="25" y={124 - value * 3.5} fontSize="10" textAnchor="end" fill="currentColor">
                {value}
              </text>
            </g>
          ))}
          {values.map((value, index) => {
            const x = 30 + barWidth * index + barWidth / 2;
            return (
              <g key={value.label}>
                {mode === "range" ? (
                  <>
                    <line
                      x1={x}
                      x2={x}
                      y1={120 - value.max * 3.5}
                      y2={120 - value.min * 3.5}
                      stroke="#6388ad"
                      strokeWidth="4"
                    />
                    <circle cx={x} cy={120 - value.mean * 3.5} r="4" fill="#328779" />
                  </>
                ) : (
                  <rect
                    x={x - barWidth * 0.3}
                    y={120 - value.mean * 3.5}
                    width={barWidth * 0.6}
                    height={value.mean * 3.5}
                    rx="2"
                    fill="#328779"
                  />
                )}
                <text x={x} y="136" textAnchor="middle" fontSize="9" fill="currentColor">
                  {value.label}
                </text>
              </g>
            );
          })}
        </svg>
        <div role="list" aria-label="Chart data">
          {values.map((value) => (
            <div role="listitem" key={value.label}>
              {value.label}:{" "}
              {mode === "range" ? "min " + value.min + ", max " + value.max + ", mean " : ""}
              {Number(value.mean.toFixed(2))} ms
            </div>
          ))}
        </div>
      </div>
      <Result
        title={
          mode === "raw"
            ? "12 original samples"
            : mode === "mean"
              ? "3 averages · peak hidden"
              : "3 ranges · peak preserved"
        }
      >
        <p>
          Displayed groups: {values.length} of {readings.length} original samples. Original maximum:
          30 ms.{" "}
          {mode === "mean"
            ? "The first average is 11.25 ms; it hides the 30 ms sample."
            : mode === "range"
              ? "The first range is 4–30 ms with average 11.25 ms. Exact sample order is not preserved."
              : "The fourth sample is 30 ms."}
        </p>
      </Result>
      <Reset onReset={() => setMode("raw")} />
    </Workshop>
  );
}

export function DatasetRetentionLab() {
  const [policy, setPolicy] = useState<"retain" | "bounded">("retain");
  const [pages, setPages] = useState(1);
  const plan = retentionPlan(policy, pages);
  return (
    <Workshop
      label="Dataset retention lab"
      title="Bound retained records as a reader loads more pages"
      instructions="Each page adds 50 new fictional records. Compare retaining everything with a 150-record working-set limit. The assumed 1 KiB per record is a payload estimate, not measured JavaScript heap usage."
    >
      <Choices
        label="Retention policy"
        choices={[
          ["retain", "Retain every page"],
          ["bounded", "Keep latest 150 records"],
        ]}
        value={policy}
        onChange={setPolicy}
      />
      <StoryBeat
        person="ravi"
        pose={policy === "bounded" ? "explain" : "think"}
        quote="A small DOM does not guarantee a small data cache. Retention has its own budget."
      />
      <div className="architecture-provider-node">
        <strong>Pages loaded: {pages} of 12</strong>
        <p>
          All fetched records: {plan.loaded} · Retained records: {plan.retained}
        </p>
        <svg viewBox="0 0 300 76" style={{ width: "100%", maxWidth: 480 }} aria-hidden="true">
          <rect x="5" y="8" width="290" height="20" rx="3" fill="currentColor" opacity=".07" />
          <rect x="5" y="8" width={(290 * plan.loaded) / 600} height="20" rx="3" fill="#6388ad" />
          <text x="5" y="44" fontSize="11" fill="currentColor">
            Retained working set
          </text>
          <rect x="5" y="50" width="290" height="20" rx="3" fill="currentColor" opacity=".07" />
          <rect
            x="5"
            y="50"
            width={(290 * plan.retained) / 600}
            height="20"
            rx="3"
            fill="#328779"
          />
        </svg>
        <p>
          Retained task IDs: {plan.firstRetained}–{plan.loaded} · Evicted: {plan.evicted}
        </p>
      </div>
      <Result title={"Estimated retained payload: " + plan.payloadKiB + " KiB"}>
        <p>
          Compared with retaining all loaded records:{" "}
          {retentionPlan("retain", pages).payloadKiB - plan.payloadKiB} KiB estimated payload
          avoided.
        </p>
        <p>
          {plan.evicted
            ? "Older cached rows need a reload or lookup to revisit. Eviction does not delete authoritative records. Preserve drafts and selected IDs separately."
            : "All loaded records are retained in this fixture."}
        </p>
      </Result>
      <div className="story-action-row">
        <button
          type="button"
          className={primary}
          disabled={pages === 12}
          onClick={() => setPages((value) => value + 1)}
        >
          Load next page
        </button>
        <button type="button" className={secondary} onClick={() => setPages(12)}>
          Load all 12 pages
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            setPages(1);
            setPolicy("retain");
          }}
        >
          Reset
        </button>
      </div>
    </Workshop>
  );
}
