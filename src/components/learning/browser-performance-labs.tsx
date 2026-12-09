"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  budgetReport,
  changePath,
  closeEditor,
  frameInterval,
  gradeVital,
  initialMemory,
  layoutOperations,
  openEditor,
  percentile75,
  pipelineStages,
  readAfterWriteGroups,
  vitalVisits,
  workSchedule,
  type BudgetCase,
  type ChangeKind,
  type CleanupMode,
  type LayoutStrategy,
  type Metric,
  type VitalCase,
  type WorkMode,
} from "@/lib/browser-performance-lab";
import { StoryBeat, StoryProgress } from "./learning-story";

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
        <span className="eyebrow">Browser performance · Guided experiment</span>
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
    <div className="story-choice-grid" role="group" aria-label={label}>
      {choices.map(([id, text]) => (
        <button
          key={id}
          type="button"
          className={secondary}
          aria-pressed={id === value}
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

export function BrowserPipelineLab() {
  const [step, setStep] = useState(0);
  const stage = pipelineStages[step];
  return (
    <Workshop
      label="Browser pipeline lab"
      title="Turn a product document into a visible card"
      instructions="Predict what the browser needs next. Follow the document tree, style rules, box positions, drawing and composition. This is a simplified model of browser work, not a live browser trace."
    >
      <StoryProgress current={step} labels={pipelineStages.map((item) => item.label)} />
      <StoryBeat person="asha" pose={step === 5 ? "happy" : "wait"} quote={stage.detail} />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>HTML · Document nodes</strong>
          <p>article → h2, p, button, hidden note</p>
          {step >= 1 && <p>CSS rules: blue button; hidden note has display: none.</p>}
          {step >= 2 && <p>Resolved style: heading, price, button; note hidden.</p>}
        </div>
        <div className="architecture-provider-node">
          <strong>
            Product card ·{" "}
            {step < 3
              ? "No boxes yet"
              : step === 3
                ? "Layout boxes"
                : step === 4
                  ? "Paint preview"
                  : "Composed preview"}
          </strong>
          <svg viewBox="0 0 260 150" style={{ width: "100%", maxWidth: 360 }} aria-hidden="true">
            <rect
              x="5"
              y="5"
              width="250"
              height="140"
              rx="8"
              fill="none"
              stroke="currentColor"
              opacity=".45"
            />
            {step < 3 ? (
              <text x="130" y="80" fontSize="13" textAnchor="middle" fill="currentColor">
                Waiting for layout
              </text>
            ) : (
              <>
                <rect
                  x="18"
                  y="19"
                  width="224"
                  height="26"
                  rx="3"
                  fill={step >= 4 ? "#dce8f1" : "none"}
                  stroke="#7692ac"
                  strokeDasharray={step === 3 ? "4 3" : undefined}
                />
                <rect
                  x="18"
                  y="53"
                  width="115"
                  height="23"
                  rx="3"
                  fill={step >= 4 ? "#dce8f1" : "none"}
                  stroke="#7692ac"
                  strokeDasharray={step === 3 ? "4 3" : undefined}
                />
                <rect
                  x="18"
                  y="88"
                  width="130"
                  height="38"
                  rx="6"
                  fill={step >= 4 ? "#245a90" : "none"}
                  stroke="#7692ac"
                  strokeDasharray={step === 3 ? "4 3" : undefined}
                />
                {step >= 4 && (
                  <g fontSize="13">
                    <text x="27" y="37" fill="#172b43">
                      Mechanical keyboard
                    </text>
                    <text x="27" y="69" fill="#172b43">
                      ₹1,299
                    </text>
                    <text x="83" y="112" fill="white" textAnchor="middle">
                      View product
                    </text>
                  </g>
                )}
              </>
            )}
          </svg>
          <p>
            {step >= 3
              ? "The hidden note is in the document but has no layout box."
              : "Markup and rules are not pixels."}
          </p>
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>{stage.title}</strong>
        <p>{stage.detail}</p>
      </div>
      <StepControls step={step} last={5} onChange={setStep} />
    </Workshop>
  );
}

export function RenderingChangeLab() {
  const [kind, setKind] = useState<ChangeKind>("width");
  const [changed, setChanged] = useState(false);
  const path = changePath(kind);
  const size = changed ? path.after : path.before;
  const translation = changed && kind === "transform" ? 24 : 0;
  return (
    <Workshop
      label="Rendering change lab"
      title="Change one card and observe which work may be needed"
      instructions="Choose width, color or visual movement. Predict whether the second card moves, then apply the change. The stage list is a typical simplified path, not a measured browser trace."
    >
      <Choices
        label="Property"
        choices={
          [
            ["width", "Change width"],
            ["color", "Change background"],
            ["transform", "Move with transform"],
          ] as const
        }
        value={kind}
        onChange={(value) => {
          setKind(value);
          setChanged(false);
        }}
      />
      <StoryBeat
        person="ravi"
        pose={changed ? "explain" : "think"}
        quote="I want to change only the parts of the screen that need to change."
      />
      <div className="architecture-provider-node">
        <strong>Two neighboring cards</strong>
        <svg viewBox="0 0 250 90" style={{ width: "100%", maxWidth: 400 }} aria-hidden="true">
          <rect
            x="10"
            y="16"
            width={size}
            height="52"
            rx="5"
            fill="none"
            stroke="currentColor"
            strokeDasharray="3 3"
            opacity=".5"
          />
          <rect
            x={10 + size + 12}
            y="16"
            width="72"
            height="52"
            rx="5"
            fill="#dae7e5"
            stroke="#769c96"
          />
          <text x={10 + size + 48} y="47" textAnchor="middle" fontSize="14" fill="#173a35">
            B
          </text>
          <rect
            x={10 + translation}
            y="16"
            width={size}
            height="52"
            rx="5"
            fill={changed && kind === "color" ? "#8c5a29" : "#426a9a"}
          />
          <text
            x={10 + translation + size / 2}
            y="47"
            textAnchor="middle"
            fontSize="14"
            fill="white"
          >
            A
          </text>
        </svg>
        <p>
          Card A layout width: {size} CSS pixels · Card B layout start: {22 + size}
        </p>
        <p>Card A visual offset: {translation} CSS pixels</p>
      </div>
      <div className="story-insight" role="status">
        <strong>{changed ? path.summary : "Predict the result"}</strong>
        <p>
          {changed
            ? "Typical work: " + path.stages.join(" → ")
            : "Choose a property and apply it. The diagram shows a layout box and visual position separately."}
        </p>
        {changed && (
          <p>
            Card B layout moved by {size - path.before} CSS pixels. Card A visual translation:{" "}
            {translation} CSS pixels.
          </p>
        )}
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={primary}
          disabled={changed}
          onClick={() => setChanged(true)}
        >
          Apply change
        </button>
        <button type="button" className={secondary} onClick={() => setChanged(false)}>
          Reset
        </button>
      </div>
    </Workshop>
  );
}

export function LayoutReadWriteLab() {
  const [strategy, setStrategy] = useState<LayoutStrategy>("alternating");
  const [result, setResult] = useState<{ widths: number[]; groups: number } | null>(null);
  const samples = useRef<HTMLDivElement>(null);

  function elements() {
    return Array.from(samples.current?.querySelectorAll<HTMLElement>("[data-layout-sample]") ?? []);
  }

  function reset() {
    for (const item of elements()) item.style.width = "48px";
    setResult(null);
  }

  function run() {
    const items = elements();
    if (!samples.current || items.length !== 6) return;
    for (const item of items) item.style.width = "48px";
    // Resolve the initial geometry before either comparison starts.
    void samples.current.offsetWidth;
    const operations = layoutOperations(strategy);
    const widths: number[] = [];
    for (const operation of operations) {
      const item = items[operation.index];
      if (operation.kind === "write") item.style.width = "72px";
      else widths.push(item.offsetWidth);
    }
    setResult({ widths, groups: readAfterWriteGroups(operations) });
  }

  return (
    <Workshop
      label="Layout read and write lab"
      title="Resize six real task markers without repeatedly asking for layout"
      instructions="Run alternating writes and reads, then batch the writes before the reads. These six local elements are real DOM nodes. We count read-after-write groups in our code, not actual browser layout passes or timings."
    >
      <Choices
        label="Layout strategy"
        choices={
          [
            ["alternating", "Write, read, repeat"],
            ["batched", "All writes, then reads"],
          ] as const
        }
        value={strategy}
        onChange={(value) => {
          setStrategy(value);
          reset();
        }}
      />
      <StoryBeat
        person="ravi"
        pose={result ? "explain" : "think"}
        quote="Can I ask for the final sizes once the changes are grouped?"
      />
      <div className="architecture-provider-node">
        <strong>Real sample elements</strong>
        <div ref={samples} style={{ display: "grid", gap: 6, maxWidth: "100%" }}>
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              data-layout-sample
              style={{
                width: 48,
                // Keep geometry writes immediate, even under the global reduced-motion rule.
                transitionProperty: "none",
                height: 12,
                borderRadius: 4,
                background: "#438384",
                boxSizing: "border-box",
              }}
            />
          ))}
        </div>
        <p>Starting width: 48 CSS pixels. Requested width: 72 CSS pixels.</p>
      </div>
      <div className="story-insight" role="status">
        <strong>{result ? "Read-after-write groups: " + result.groups : "Ready to measure"}</strong>
        <p>
          {result
            ? "Actual offsetWidth readings: " + result.widths.join(", ") + "px"
            : "Predict the six measured widths before running."}
        </p>
        <p>
          {result
            ? "Both strategies reach the same sizes. Grouping reduces repeated opportunities for forced layout; confirm actual layout work in a performance recording."
            : "Only the small sample region is changed; no artificial delay is added."}
        </p>
        {result && (
          <p>
            Compared with alternating writes and reads:{" "}
            {readAfterWriteGroups(layoutOperations("alternating")) - result.groups} fewer
            read-after-write groups.
          </p>
        )}
      </div>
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

export function MainThreadLab() {
  const [mode, setMode] = useState<WorkMode>("blocking");
  const [rate, setRate] = useState("60");
  const [shown, setShown] = useState(false);
  const schedule = workSchedule(mode);
  const interval = frameInterval(Number(rate));
  return (
    <Workshop
      label="Main thread lab"
      title="Let Ravi respond to a click while preparing a task list"
      instructions="The example contains 72 milliseconds of work. A click arrives at millisecond 10. Compare one uninterrupted task with six 12-millisecond chunks that yield. Choose a display refresh rate and reveal the fictional timeline."
    >
      <Choices
        label="Work strategy"
        choices={
          [
            ["blocking", "One long task"],
            ["yielding", "Yield between chunks"],
          ] as const
        }
        value={mode}
        onChange={(value) => {
          setMode(value);
          setShown(false);
        }}
      />
      <Choices
        label="Refresh rate"
        choices={
          [
            ["60", "60 Hz"],
            ["120", "120 Hz"],
            ["200", "200 Hz"],
          ] as const
        }
        value={rate}
        onChange={setRate}
      />
      <StoryBeat
        person="ravi"
        pose={!shown ? "think" : mode === "blocking" ? "worried" : "happy"}
        quote={
          !shown
            ? "When will my click be handled?"
            : mode === "blocking"
              ? "My click waited behind one long task."
              : "The scheduler had an opportunity to handle my click between chunks."
        }
      />
      <div className="architecture-provider-node">
        <strong>Display refresh interval: {interval.toFixed(2)} ms</strong>
        <p>
          Approximate interval = 1000 ms divided by {rate} updates per second. Browser work must
          share this time with other costs.
        </p>
        {shown && (
          <>
            <svg viewBox="0 0 280 77" style={{ width: "100%", maxWidth: 460 }} aria-hidden="true">
              <rect
                x="10"
                y="19"
                width="260"
                height="26"
                rx="4"
                fill="currentColor"
                opacity=".08"
              />
              {schedule.segments.map((segment, index) => (
                <rect
                  key={index}
                  x={10 + segment.start * 3.25}
                  y="19"
                  width={(segment.end - segment.start) * 3.25 - 0.5}
                  height="26"
                  rx="2"
                  fill={
                    segment.kind === "work"
                      ? "#6c83aa"
                      : segment.kind === "input"
                        ? "#a96e2e"
                        : "#30897d"
                  }
                />
              ))}
              <line
                x1={10 + schedule.clickAt * 3.25}
                x2={10 + schedule.clickAt * 3.25}
                y1="10"
                y2="49"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <text x="10" y="66" fontSize="11" fill="currentColor">
                0 ms
              </text>
              <text x="270" y="66" fontSize="11" fill="currentColor" textAnchor="end">
                80 ms
              </text>
            </svg>
            <p>
              Blue: work · Amber: click handler · Teal: display preparation · Line: click at 10 ms.
            </p>
            <p>
              Longest task: {schedule.longest} ms · Input wait: {schedule.wait} ms · Handler: 4 ms ·
              Display: 4 ms
            </p>
          </>
        )}
      </div>
      <div className="story-insight" role="status">
        <strong>
          {shown
            ? "Modeled click-to-display: " + schedule.latency + " ms"
            : "Predict the click delay"}
        </strong>
        <p>
          {shown
            ? "Total work is unchanged. The model assumes the click is prioritized at the first yield; a real scheduler and actual frame presentation can differ. This is not an INP measurement."
            : "Choose a work strategy, then reveal its timeline."}
        </p>
        {shown && (
          <p>
            Compared with one long task: {workSchedule("blocking").latency - schedule.latency} ms
            less modeled click-to-display delay. The longest work chunk spans approximately{" "}
            {(schedule.longest / interval).toFixed(1)} refresh intervals.
          </p>
        )}
      </div>
      <div className="story-action-row">
        <button type="button" className={primary} onClick={() => setShown(true)}>
          Reveal timeline
        </button>
        <button type="button" className={secondary} onClick={() => setShown(false)}>
          Reset
        </button>
      </div>
    </Workshop>
  );
}

export function MemoryLifecycleLab() {
  const [mode, setMode] = useState<CleanupMode>("retain");
  const [state, setState] = useState(initialMemory);
  return (
    <Workshop
      label="Memory lifecycle lab"
      title="Close a task editor without leaving unnecessary references"
      instructions="Each editor owns three example objects. Open and close it several times. Compare retaining references with cleanup. This bounded model represents objects, not measured bytes or actual memory leaks."
    >
      <Choices
        label="Cleanup policy"
        choices={
          [
            ["retain", "Forget cleanup"],
            ["release", "Release references"],
          ] as const
        }
        value={mode}
        onChange={(value) => {
          setMode(value);
          setState(initialMemory());
        }}
      />
      <StoryBeat
        person="ravi"
        pose={state.retained ? "worried" : "explain"}
        quote={
          state.retained
            ? "I closed the editor, but old objects are still reachable."
            : "I only need the data for an open editor."
        }
      />
      <div className="web-flow-detail">
        <div className="architecture-provider-node">
          <strong>Editor: {state.active ? "Open" : "Closed"}</strong>
          <p>Current editor objects: {state.active ? 3 : 0}</p>
          <p>Sessions opened: {state.visits} of 5</p>
        </div>
        <div className="architecture-provider-node">
          <strong>References to closed editors</strong>
          <svg viewBox="0 0 250 54" style={{ width: "100%", maxWidth: 400 }} aria-hidden="true">
            {Array.from({ length: 15 }, (_, index) => (
              <rect
                key={index}
                x={6 + (index % 8) * 30}
                y={6 + Math.floor(index / 8) * 24}
                width="24"
                height="18"
                rx="3"
                fill={index < state.retained ? "#a96e2e" : "none"}
                stroke="currentColor"
                strokeOpacity=".45"
              />
            ))}
          </svg>
          <p>Filled boxes represent retained references.</p>
        </div>
      </div>
      <div className="story-insight" role="status">
        <strong>Retained closed-editor objects: {state.retained}</strong>
        <p>
          Closed sessions: {state.visits - (state.active ? 1 : 0)}. Objects still referenced (open
          and closed editors): {state.retained + (state.active ? 3 : 0)}.
        </p>
        <p>
          {mode === "retain"
            ? "An external owner keeps references after close."
            : "The example removes its external references. Eligible objects may be collected later, not necessarily immediately."}
        </p>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={primary}
          disabled={state.active || state.visits === 5}
          onClick={() => setState(openEditor)}
        >
          Open editor
        </button>
        <button
          type="button"
          className={secondary}
          disabled={!state.active}
          onClick={() => setState((current) => closeEditor(current, mode))}
        >
          Close editor
        </button>
        <button type="button" className={secondary} onClick={() => setState(initialMemory())}>
          Reset
        </button>
      </div>
    </Workshop>
  );
}

const metrics: { id: Metric; label: string; unit: string }[] = [
  { id: "lcp", label: "Largest Contentful Paint", unit: "ms" },
  { id: "inp", label: "Interaction to Next Paint", unit: "ms" },
  { id: "cls", label: "Cumulative Layout Shift", unit: "" },
];

export function WebVitalsLab() {
  const [scenario, setScenario] = useState<VitalCase>("baseline");
  const visits = vitalVisits(scenario);
  const good = metrics.filter(
    ({ id }) => gradeVital(id, percentile75(visits[id])) === "Good",
  ).length;
  return (
    <Workshop
      label="Web vitals lab"
      title="Find out which part of Asha's shopping experience is slow"
      instructions="Each case contains eight fictional visits with one value per metric. The nearest-rank 75th percentile is the sixth sorted value. Compare one fix at a time and then all fixes. This is not real-user telemetry."
    >
      <Choices
        label="Performance scenario"
        choices={
          [
            ["baseline", "Before fixes"],
            ["image", "Improve main image"],
            ["input", "Improve filter response"],
            ["stable", "Reserve banner space"],
            ["all", "Apply all fixes"],
          ] as const
        }
        value={scenario}
        onChange={setScenario}
      />
      <StoryBeat
        person="asha"
        pose={good === 3 ? "happy" : "wait"}
        quote="I need the product to appear, my clicks to respond, and the page to stay in place."
      />
      <div className="web-flow-detail">
        {metrics.map(({ id, label, unit }) => {
          const values = visits[id];
          const value = percentile75(values);
          return (
            <div className="architecture-provider-node" key={id}>
              <strong>{label}</strong>
              <p>
                Sorted visits: {values.join(", ")} {unit}
              </p>
              <p>
                75th percentile: {value} {unit} · {gradeVital(id, value)}
              </p>
            </div>
          );
        })}
      </div>
      <div className="story-insight" role="status">
        <strong>{good} of 3 metrics meet the good thresholds</strong>
        <p>
          {good === 3
            ? "All three example targets are met."
            : "Still outside the good range: " +
              metrics
                .filter(({ id }) => gradeVital(id, percentile75(visits[id])) !== "Good")
                .map(({ id }) => id.toUpperCase())
                .join(", ") +
              "."}
        </p>
        <p>
          Good: LCP ≤ 2500 ms; INP ≤ 200 ms; CLS ≤ 0.1. The field method evaluates a larger real
          sample and separates mobile and desktop.
        </p>
      </div>
      <div className="story-action-row">
        <button type="button" className={secondary} onClick={() => setScenario("baseline")}>
          Reset
        </button>
      </div>
    </Workshop>
  );
}

export function PerformanceBudgetLab() {
  const [scenario, setScenario] = useState<BudgetCase>("baseline");
  const rows = budgetReport(scenario);
  const passed = rows.every((row) => row.passed);
  return (
    <Workshop
      label="Performance budget lab"
      title="Catch a slow release before TaskSpace ships it"
      instructions="Compare an accepted build, a new heavy editor module, and a repaired build. These are example lab limits and observations, not this repository's actual CI budgets or field measurements."
    >
      <Choices
        label="Release candidate"
        choices={
          [
            ["baseline", "Accepted build"],
            ["regression", "Heavy editor added"],
            ["repair", "Split editor module"],
          ] as const
        }
        value={scenario}
        onChange={setScenario}
      />
      <StoryBeat
        person="ravi"
        pose={passed ? "happy" : "worried"}
        quote={
          passed
            ? "The example candidate stays within its declared limits."
            : "The new feature exceeds the limits. I need to inspect the trace before shipping."
        }
      />
      <div className="web-flow-detail">
        {rows.map((row) => (
          <div className="architecture-provider-node" key={row.name}>
            <strong>{row.name}</strong>
            <p>
              Measured fixture: {row.actual} {row.unit} · Maximum: {row.limit} {row.unit}
            </p>
            <p>{row.passed ? "Within budget" : "Over budget"}</p>
            <p>
              {row.passed
                ? "Remaining budget: " +
                  Number((row.limit - row.actual).toFixed(2)) +
                  " " +
                  row.unit
                : "Over by: " + Number((row.actual - row.limit).toFixed(2)) + " " + row.unit}
            </p>
          </div>
        ))}
      </div>
      <div className="story-insight" role="status">
        <strong>{passed ? "Candidate within budget" : "Candidate exceeds budget"}</strong>
        <p>
          Compare equivalent builds and conditions. Total Blocking Time is a lab signal, not a
          replacement for field Interaction to Next Paint.
        </p>
      </div>
      <div className="story-action-row">
        <button type="button" className={secondary} onClick={() => setScenario("baseline")}>
          Reset
        </button>
      </div>
    </Workshop>
  );
}
