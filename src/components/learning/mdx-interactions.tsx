"use client";

import { useId, useState } from "react";
import { isCorrectSelection } from "@/lib/practice-model";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";
import { CopyablePre } from "./copyable-pre";

type Step = {
  title: string;
  description: string;
  code?: string;
  state?: { label: string; value: string }[];
};

export function StepVisualizer({ title, steps }: { title: string; steps: Step[] }) {
  const [index, setIndex] = useState(0);
  if (!steps.length) return null;
  const active = Math.min(index, steps.length - 1);
  const step = steps[active];

  return (
    <section className="core-panel mdx-interaction learning-visualizer" aria-label={title}>
      <div className="core-row core-between core-wrap">
        <strong>{title}</strong>
        <span className="core-tag">
          Step {active + 1} / {steps.length}
        </span>
      </div>
      <div className="mdx-journey learning-steps" role="group" aria-label="Select step">
        {steps.map((item, i) => (
          <button key={i} type="button" aria-pressed={active === i} onClick={() => setIndex(i)}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {item.title}
          </button>
        ))}
      </div>
      <div className="mdx-journey-detail" aria-live="polite">
        <strong>{step.title}</strong>
        <p>{step.description}</p>
        {step.code && <pre className="learning-trace-code">{step.code}</pre>}
        {step.state && (
          <dl className="learning-state-grid">
            {step.state.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="core-row core-between core-wrap">
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={active === 0}
          onClick={() => setIndex(active - 1)}
        >
          Previous
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => setIndex(0)}>
          Reset
        </button>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={active === steps.length - 1}
          onClick={() => setIndex(active + 1)}
        >
          Next step →
        </button>
      </div>
      <div className="learning-step-track" aria-hidden="true">
        <div style={{ width: ((active + 1) / steps.length) * 100 + "%" }} />
      </div>
    </section>
  );
}

const journey = [
  [
    "Browser",
    "You enter a URL. The browser parses its scheme, hostname, path and other components.",
  ],
  [
    "Name lookup",
    "If a usable address is not cached, a DNS lookup helps resolve the hostname to an address.",
  ],
  [
    "Connection",
    "The browser uses a suitable connection, typically TCP with TLS for HTTPS or QUIC with TLS for HTTP/3.",
  ],
  [
    "HTTP",
    "The browser sends a request. A cache, CDN, reverse proxy or origin server may respond.",
  ],
  [
    "Rendering",
    "The browser parses the response, discovers other resources and updates the page. These activities can overlap.",
  ],
] as const;

export function RequestJourney() {
  return (
    <StepVisualizer
      title="Interactive mental model / simplified journey"
      steps={journey.map(([title, description]) => ({ title, description }))}
    />
  );
}

type QuizProps = {
  activityId?: string;
  question: string;
  options: string[];
  correct: number | number[];
  explanation: string;
};

export function KnowledgeCheck({ activityId, question, options, correct, explanation }: QuizProps) {
  const group = useId();
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const progress = useLearningProgress();
  const multiple = Array.isArray(correct);
  const passed = isCorrectSelection(selected, correct);
  const completed = activityId && progress.activities.includes(activityId);
  return (
    <form
      className="core-panel core-quiz mdx-interaction"
      onSubmit={(event) => {
        event.preventDefault();
        if (!selected.length) return;
        setChecked(true);
        if (passed && activityId) learningProgress.completeActivity(activityId);
      }}
    >
      <div className="core-row core-between core-wrap">
        <span className="eyebrow !text-primary">
          {multiple ? "Multiple answers" : "Knowledge check"}
        </span>
        {completed && <span className="core-tag core-green">Previously correct</span>}
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-3 font-semibold">{question}</legend>
        {multiple && <p className="core-small core-muted">Select every correct answer.</p>}
        <div className="grid gap-2.5">
          {options.map((option, i) => (
            <label key={i}>
              <input
                type={multiple ? "checkbox" : "radio"}
                name={group}
                checked={selected.includes(i)}
                onChange={() => {
                  setSelected((current) =>
                    multiple
                      ? current.includes(i)
                        ? current.filter((item) => item !== i)
                        : [...current, i]
                      : [i],
                  );
                  setChecked(false);
                }}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="core-row core-wrap">
        <button
          type="submit"
          disabled={!selected.length}
          className="fem-action fem-action-primary core-smallbtn"
        >
          Check answer
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => {
            setSelected([]);
            setChecked(false);
          }}
        >
          Reset
        </button>
      </div>
      {checked && (
        <div className={"core-feedback" + (passed ? "" : " wrong")} role="status">
          {passed ? "Correct! " : "Not quite. "}
          {explanation}
        </div>
      )}
    </form>
  );
}

export function PredictOutput({ code, ...quiz }: QuizProps & { code: string }) {
  return (
    <section className="learning-prediction" aria-label="Predict the output">
      <div className="eyebrow !text-primary">Predict the output / active recall</div>
      <CopyablePre>
        <code>{code}</code>
      </CopyablePre>
      <KnowledgeCheck {...quiz} />
    </section>
  );
}
