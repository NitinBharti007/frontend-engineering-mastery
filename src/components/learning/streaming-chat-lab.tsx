"use client";

import { useState } from "react";

const tokens = ["A ", "streaming ", "response ", "arrives ", "in ", "small ", "pieces."];
type Phase = "idle" | "streaming" | "cancelled" | "failed" | "complete";

export function StreamingChatLab() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const text = tokens.slice(0, count).join("");

  function start() {
    setCount(0);
    setPhase("streaming");
    setAttempt((value) => value + 1);
  }

  function next() {
    if (phase !== "streaming") return;
    const updated = count + 1;
    setCount(updated);
    if (updated === tokens.length) setPhase("complete");
  }

  return (
    <section aria-label="Streaming chat lab" className="core-panel mdx-interaction">
      <h3>Interactive lab: token streaming and recovery</h3>
      <p>
        Step through a simulated stream one chunk at a time. Observe why partial output is not a
        completed answer and how cancellation differs from failure.
      </p>
      <div className="rounded-lg border p-3">
        <p>
          <strong>User:</strong> Explain streaming in one sentence.
        </p>
        <p>
          <strong>Assistant:</strong> {text || "Waiting for response..."}
        </p>
        <p role="status">
          State: {phase} · Chunks received: {count} / {tokens.length} · Attempt: {attempt}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="fem-action fem-action-primary" onClick={start}>
          Start / retry
        </button>
        <button
          type="button"
          className="fem-action"
          disabled={phase !== "streaming"}
          onClick={next}
        >
          Receive next chunk
        </button>
        <button
          type="button"
          className="fem-action"
          disabled={phase !== "streaming"}
          onClick={() => setPhase("cancelled")}
        >
          Cancel
        </button>
        <button
          type="button"
          className="fem-action"
          disabled={phase !== "streaming"}
          onClick={() => setPhase("failed")}
        >
          Simulate disconnect
        </button>
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setPhase("idle");
            setCount(0);
            setAttempt(0);
          }}
        >
          Reset
        </button>
      </div>
      <p>
        Try receiving two chunks, then disconnecting. The partial text remains visible but is marked
        failed. Retry starts a new attempt; in a real app, use an idempotency key and reconcile the
        server&apos;s saved message before retrying.
      </p>
      <p>This is a deterministic teaching simulation, not a live model connection.</p>
    </section>
  );
}
