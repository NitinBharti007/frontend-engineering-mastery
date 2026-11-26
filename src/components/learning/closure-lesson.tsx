"use client";

import Link from "next/link";
import { ArrowRight, Check, Clock, FlaskConical } from "lucide-react";
import { useState } from "react";
import { CoreHeading } from "./core-ui";
import { CodeEditor } from "./code-editor";
import { usePreview } from "./use-preview";
import { Progress } from "@/components/ui/progress";
import { lessonCode } from "@/lib/preview-runner";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

const sections = [
  ["mental", "01 Mental model"],
  ["experiment", "02 Experiment"],
  ["production", "03 Production thinking"],
  ["knowledge", "04 Knowledge check"],
] as const;

function createCounter() {
  let count = 0;
  return () => ++count;
}

function ClosureDiagram() {
  const [next, setNext] = useState(() => createCounter());
  const [count, setCount] = useState(0);
  return (
    <div className="core-panel core-diagram">
      <svg
        role="img"
        aria-label={"A returned function retains access to count, currently " + count}
        viewBox="0 0 330 204"
      >
        <rect
          x="6"
          y="6"
          width="318"
          height="192"
          rx="8"
          fill="var(--background)"
          stroke="var(--border)"
          strokeDasharray="5 4"
        />
        <text x="20" y="25" fill="var(--muted-foreground)" fontSize="10" fontFamily="monospace">
          LEXICAL ENVIRONMENT
        </text>
        <rect
          x="20"
          y="39"
          width="290"
          height="44"
          rx="5"
          fill="var(--card)"
          stroke="var(--border)"
        />
        <text x="31" y="57" fill="var(--foreground)" fontSize="11" fontFamily="monospace">
          createCounter()
        </text>
        <text x="31" y="72" fill="var(--primary)" fontSize="11" fontFamily="monospace">
          let count = {count}
        </text>
        <path d="M165 124V88m-5 6 5-6 5 6" fill="none" stroke="var(--primary)" strokeWidth="1.6" />
        <circle className="core-signal" cx="165" cy="108" r="3" fill="var(--primary)" />
        <rect
          x="65"
          y="125"
          width="200"
          height="48"
          rx="5"
          fill="var(--accent)"
          stroke="var(--primary)"
        />
        <text
          x="165"
          y="144"
          fill="var(--primary)"
          fontFamily="monospace"
          fontSize="11"
          textAnchor="middle"
        >
          returned function
        </text>
        <text
          x="165"
          y="160"
          fill="var(--foreground)"
          fontFamily="monospace"
          fontSize="11"
          textAnchor="middle"
        >
          () =&gt; ++count
        </text>
        <text x="165" y="189" fill="var(--muted-foreground)" fontSize="10" textAnchor="middle">
          The binding remains accessible.
        </text>
      </svg>
      <div className="core-stack">
        <span className="eyebrow">Interactive mental model</span>
        <span className="core-count" aria-live="polite">
          {count}
        </span>
        <div className="core-row core-wrap">
          <button
            type="button"
            className="fem-action fem-action-primary core-smallbtn"
            onClick={() => setCount(next())}
          >
            Call next()
          </button>
          <button
            type="button"
            className="fem-action core-smallbtn"
            onClick={() => {
              setNext(() => createCounter());
              setCount(0);
            }}
          >
            Reset
          </button>
        </div>
        <span className="core-small core-muted">Watch the retained variable update.</span>
      </div>
    </div>
  );
}

function KnowledgeCheck() {
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const answers = [
    ["global", "The variable becomes global."],
    ["closure", "The returned function retains access to the outer binding."],
    ["copy", "JavaScript copies the variable on every call."],
  ];
  return (
    <form
      className="core-panel core-quiz"
      onSubmit={(event) => {
        event.preventDefault();
        setChecked(true);
      }}
    >
      <fieldset className="grid min-w-0 gap-2.5">
        <legend className="sr-only">Why does the count persist?</legend>
        {answers.map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="closure-answer"
              value={value}
              checked={answer === value}
              onChange={() => {
                setAnswer(value);
                setChecked(false);
              }}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="core-row core-wrap">
        <button type="submit" className="fem-action fem-action-primary">
          Check answer
        </button>
        <span className={"core-feedback" + (answer === "closure" ? "" : " wrong")} role="status">
          {checked
            ? !answer
              ? "Choose an answer first."
              : answer === "closure"
                ? "Correct — access to the binding is retained."
                : "Not quite. It is neither global nor copied on each call."
            : ""}
        </span>
      </div>
    </form>
  );
}

export function ClosureLesson() {
  const progress = useLearningProgress();
  const [code, setCode] = useState(lessonCode);
  const preview = usePreview("lesson");
  return (
    <div className="core-lesson-layout">
      <article className="core-lesson-content" id="closures">
        <CoreHeading
          eyebrow="Module 05 · Chapter 04 / Sample lesson"
          title={
            <>
              Functions that <em>remember.</em>
            </>
          }
          description="How JavaScript retains access to lexical bindings, and how that concept powers practical frontend engineering."
        >
          <div className="core-row core-wrap mt-4">
            <span className="core-tag core-amber">Intermediate</span>
            <span className="core-tag">
              <Clock size={13} aria-hidden="true" />
              18 min read
            </span>
            <span className="core-tag">
              <FlaskConical size={13} aria-hidden="true" />3 interactions
            </span>
          </div>
        </CoreHeading>
        <section className="core-lesson-section" id="mental">
          <p className="eyebrow !text-primary">01 / Mental model</p>
          <h2>What is a closure?</h2>
          <p>
            A closure is the combination of a function and access to its surrounding lexical
            environment. The returned function can continue to access an outer variable even after
            the outer function returns.
          </p>
          <ClosureDiagram />
          <div className="core-note mt-4">
            <strong>Think like an engineer.</strong> A closure retains access to bindings, not an
            immutable snapshot of their values.
          </div>
        </section>
        <section className="core-lesson-section" id="experiment">
          <p className="eyebrow !text-primary">02 / Experiment</p>
          <h2>Make the code your own.</h2>
          <p>
            Change the initial value or call the function again. Run the example and compare the
            output with your prediction.
          </p>
          <CodeEditor
            mode="lesson"
            code={code}
            onChange={setCode}
            running={preview.running}
            result={preview.result}
            onRun={() => void preview.run(code)}
            onReset={() => {
              setCode(lessonCode);
              preview.reset();
            }}
          />
          <p className="!text-xs">
            The local preview runs synchronous JavaScript in a time-limited worker inside a
            sandboxed frame. DOM, networking and framework experiments are not included.
          </p>
        </section>
        <section className="core-lesson-section" id="production">
          <p className="eyebrow !text-primary">03 / Production thinking</p>
          <h2>From counter to debouncing.</h2>
          <p>
            In a search field, a closure can preserve a timer between calls. Debouncing reduces
            repeated requests by waiting until the user stops typing. A production implementation
            also needs to consider cancellation, stale responses and component cleanup.
          </p>
          <div className="core-note">
            <strong>Trade-off.</strong> Debouncing reduces redundant calls but introduces delay.
            Throttling is often better for continuously updating interactions. Choose based on the
            user experience and request semantics.
          </div>
        </section>
        <section className="core-lesson-section" id="knowledge">
          <p className="eyebrow !text-primary">04 / Check your understanding</p>
          <h2>Why does the count persist?</h2>
          <KnowledgeCheck />
        </section>
        <div className="core-lesson-bottom">
          <button
            type="button"
            className="fem-action"
            aria-pressed={progress.lesson}
            onClick={learningProgress.toggleLesson}
          >
            <Check size={17} aria-hidden="true" />
            {progress.lesson ? "Sample lesson completed" : "Mark sample lesson complete"}
          </button>
          <Link className="fem-action fem-action-primary" href="/playground#arrays">
            Continue to coding lab <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </article>
      <aside aria-label="On this page" className="core-toc">
        <span className="eyebrow">On this page</span>
        {sections.map(([id, title]) => (
          <a key={id} href={"#" + id}>
            {title}
          </a>
        ))}
        <div className="mt-2 grid gap-2 border-t border-border pt-3">
          <span>Sample chapter</span>
          <Progress value={progress.lesson ? 100 : 0} label="Sample chapter completion" />
          <span>{progress.lesson ? "Completed" : "Not completed"}</span>
        </div>
      </aside>
    </div>
  );
}
