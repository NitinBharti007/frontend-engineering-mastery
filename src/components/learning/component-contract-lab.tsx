"use client";

import { useState } from "react";

type Variant = "primary" | "secondary";
type Size = "small" | "medium";
type State = "idle" | "loading" | "disabled";

export function ComponentContractLab() {
  const [variant, setVariant] = useState<Variant>("primary");
  const [size, setSize] = useState<Size>("medium");
  const [state, setState] = useState<State>("idle");
  const [clicks, setClicks] = useState(0);

  return (
    <section aria-label="Component contract lab" className="core-panel mdx-interaction">
      <h3>Interactive lab: design one reusable button</h3>
      <p>
        Choose a visual variant, a size, and a behavior state. Notice that the
        same component contract works for multiple screens without copying
        event handlers or accessibility rules.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <label>
          Variant
          <select
            value={variant}
            onChange={(event) => setVariant(event.target.value as Variant)}
          >
            <option value="primary">Primary</option>
            <option value="secondary">Secondary</option>
          </select>
        </label>
        <label>
          Size
          <select
            value={size}
            onChange={(event) => setSize(event.target.value as Size)}
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
          </select>
        </label>
        <label>
          State
          <select
            value={state}
            onChange={(event) => setState(event.target.value as State)}
          >
            <option value="idle">Idle</option>
            <option value="loading">Loading</option>
            <option value="disabled">Disabled</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={variant === "primary" ? "fem-action fem-action-primary" : "fem-action"}
          style={{ fontSize: size === "small" ? 12 : 16, padding: size === "small" ? "6px 10px" : "12px 16px" }}
          disabled={state !== "idle"}
          aria-busy={state === "loading"}
          onClick={() => setClicks((value) => value + 1)}
        >
          {state === "loading" ? "Saving…" : "Save changes"}
        </button>
        <span role="status">Successful clicks: {clicks}</span>
      </div>
      <p>
        <strong>Contract:</strong> variant={variant}, size={size},
        state={state}. {state === "idle"
          ? "The action is enabled and can be triggered by keyboard or pointer."
          : state === "loading"
            ? "The action is busy and disabled to prevent duplicate submissions."
            : "The action is disabled and cannot submit."}
      </p>
      <p>
        Try clicking in each state. The counter should only change when idle.
        In production, loading should come from the real asynchronous operation,
        not a permanently selected demo state.
      </p>
    </section>
  );
}
