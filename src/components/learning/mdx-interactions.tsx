"use client";

import { useId, useState } from "react";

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
  const [active, setActive] = useState(0);
  return (
    <section className="core-panel mdx-interaction" aria-label="Interactive request journey">
      <div className="eyebrow !text-primary">Interactive mental model / simplified journey</div>
      <div className="mdx-journey" role="group" aria-label="Request stages">
        {journey.map(([title], i) => (
          <button
            key={title}
            type="button"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {title}
          </button>
        ))}
      </div>
      <div className="mdx-journey-detail" aria-live="polite">
        <strong>{journey[active][0]}</strong>
        <p>{journey[active][1]}</p>
      </div>
      <div className="core-row core-between">
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={active === 0}
          onClick={() => setActive((n) => Math.max(0, n - 1))}
        >
          Previous
        </button>
        <span className="core-small core-muted">
          {active + 1} of {journey.length}
        </span>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={active === journey.length - 1}
          onClick={() => setActive((n) => Math.min(journey.length - 1, n + 1))}
        >
          Next step →
        </button>
      </div>
    </section>
  );
}

export function KnowledgeCheck({
  question,
  options,
  correct,
  explanation,
}: {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}) {
  const group = useId();
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  return (
    <form
      className="core-panel core-quiz mdx-interaction"
      onSubmit={(e) => {
        e.preventDefault();
        setChecked(true);
      }}
    >
      <fieldset>
        <legend className="mb-3 font-semibold">{question}</legend>
        <div className="grid gap-2.5">
          {options.map((option, i) => (
            <label key={i}>
              <input
                type="radio"
                name={group}
                checked={answer === i}
                onChange={() => {
                  setAnswer(i);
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
          disabled={answer === null}
          className="fem-action fem-action-primary core-smallbtn"
        >
          Check answer
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => {
            setAnswer(null);
            setChecked(false);
          }}
        >
          Reset
        </button>
      </div>
      {checked && answer !== null && (
        <div className={"core-feedback" + (answer === correct ? "" : " wrong")} role="status">
          {answer === correct ? "Correct! " : "Not quite. "}
          {explanation}
        </div>
      )}
    </form>
  );
}
