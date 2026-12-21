"use client";
import { useState, type ReactNode } from "react";
import { StoryBeat } from "./learning-story";
import {
  applyEvent,
  capacity,
  initialBoard,
  presence,
  reconnect,
  retryDelay,
  transports,
  type Board,
  type Transport,
} from "@/lib/realtime-lab";
const cls = "fem-action core-smallbtn";
function Lab({
  name,
  title,
  guide,
  children,
}: {
  name: string;
  title: string;
  guide: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={name}>
      <div className="story-mission">
        <span className="eyebrow">Real-time · Local experiment</span>
        <strong>{title}</strong>
        <p>{guide}</p>
      </div>
      <StoryBeat
        person="asha"
        pose="think"
        quote="What does my TaskSpace board do when messages arrive late or the network drops?"
      />
      {children}
      <p>
        Fictional, deterministic simulation. No network requests, credentials or real subscriptions.
      </p>
    </section>
  );
}
function Buttons({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="story-choice-grid" role="group" aria-label={label}>
      {children}
    </div>
  );
}
function Result({ children }: { children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      {children}
    </div>
  );
}
export function TransportLab() {
  const [mode, setMode] = useState<Transport>("polling");
  const [direction, behavior, tradeoff] = transports[mode];
  return (
    <Lab
      name="Transport comparison lab"
      title="How should Asha receive new tasks?"
      guide="Select each transport. Predict which uses a held HTTP request and which permits two-way messages on the same connection."
    >
      <Buttons label="Transport">
        {(Object.keys(transports) as Transport[]).map((m) => (
          <button
            type="button"
            key={m}
            className={cls}
            aria-pressed={m === mode}
            onClick={() => setMode(m)}
          >
            {m === "sse"
              ? "Server-Sent Events"
              : m === "websocket"
                ? "WebSocket"
                : m === "long-polling"
                  ? "Long polling"
                  : "Polling"}
          </button>
        ))}
      </Buttons>
      <ol className="l10n-trace">
        <li>
          <strong>Direction</strong>
          <span>{direction}</span>
        </li>
        <li>
          <strong>Mechanism</strong>
          <span>{behavior}</span>
        </li>
        <li>
          <strong>Trade-off</strong>
          <span>{tradeoff}</span>
        </li>
      </ol>
      <Result>
        Changing transport never bypasses server authorization. Choose based on frequency,
        direction, infrastructure and fallback needs.
      </Result>
    </Lab>
  );
}
export function EventOrderingLab() {
  const [board, setBoard] = useState<Board>(initialBoard);
  const [message, setMessage] = useState(
    "Start at version 4. Predict what e5, replay e5, and e7 will do.",
  );
  function receive(id: string, version: number, status: string) {
    const next = applyEvent(board, { id, version, status });
    setBoard(next.board);
    setMessage(next.message);
  }
  return (
    <Lab
      name="Event ordering lab"
      title="Asha receives duplicated and out-of-order updates"
      guide="Receive e5, replay e5, try e7 before e6. A gap needs resync; it is not safe to guess missing states."
    >
      <Buttons label="Incoming events">
        <button type="button" className={cls} onClick={() => receive("e5", 5, "doing")}>
          Receive e5 · v5
        </button>
        <button type="button" className={cls} onClick={() => receive("e5", 5, "doing")}>
          Replay e5 · v5
        </button>
        <button type="button" className={cls} onClick={() => receive("e7", 7, "done")}>
          Receive e7 · v7
        </button>
        <button type="button" className={cls} onClick={() => receive("e6", 6, "review")}>
          Receive e6 · v6
        </button>
        <button
          type="button"
          className={cls}
          onClick={() => {
            setBoard(initialBoard);
            setMessage("Reset to version 4.");
          }}
        >
          Reset
        </button>
      </Buttons>
      <ol className="l10n-trace">
        <li>
          <strong>Version</strong>
          <span>{board.version}</span>
        </li>
        <li>
          <strong>Status</strong>
          <span>{board.status}</span>
        </li>
        <li>
          <strong>Seen IDs</strong>
          <span>{board.seen.join(", ") || "none"}</span>
        </li>
      </ol>
      <Result>{message} Acknowledging an event does not guarantee exactly-once delivery.</Result>
    </Lab>
  );
}
export function ReconnectLab() {
  const [attempt, setAttempt] = useState(1);
  const [session, setSession] = useState(true);
  const [cursor, setCursor] = useState(true);
  return (
    <Lab
      name="Reconnect and resume lab"
      title="The train enters a tunnel"
      guide="Advance retry attempts. Expire the session or cursor and compare the recovery decision. The deterministic delay omits random jitter."
    >
      <Buttons label="Connection controls">
        <button
          type="button"
          className={cls}
          onClick={() => setAttempt((a) => Math.min(10, a + 1))}
        >
          Next failed attempt
        </button>
        <button
          type="button"
          className={cls}
          aria-pressed={!session}
          onClick={() => setSession((s) => !s)}
        >
          Session {session ? "valid" : "expired"}
        </button>
        <button
          type="button"
          className={cls}
          aria-pressed={!cursor}
          onClick={() => setCursor((s) => !s)}
        >
          Cursor {cursor ? "valid" : "expired"}
        </button>
        <button
          type="button"
          className={cls}
          onClick={() => {
            setAttempt(1);
            setSession(true);
            setCursor(true);
          }}
        >
          Reset
        </button>
      </Buttons>
      <ol className="l10n-trace">
        <li>
          <strong>Attempt</strong>
          <span>{attempt}</span>
        </li>
        <li>
          <strong>Retry delay</strong>
          <span>{retryDelay(attempt)} ms</span>
        </li>
      </ol>
      <Result>
        {reconnect(session, cursor)} Add jitter and respect retry hints in production; stop on
        logout.
      </Result>
    </Lab>
  );
}
export function BackpressureLab() {
  const [incoming, setIncoming] = useState(12);
  const [bounded, setBounded] = useState(true);
  const result = capacity(incoming, bounded);
  return (
    <Lab
      name="Backpressure lab"
      title="Events arrive faster than the screen renders"
      guide="The fictional render capacity is eight updates per cycle. Change the arrival rate and queue policy; observe why a snapshot is needed after coalescing."
    >
      <Buttons label="Queue controls">
        <button
          type="button"
          className={cls}
          onClick={() => setIncoming((n) => Math.min(32, n + 4))}
        >
          Add four events
        </button>
        <button
          type="button"
          className={cls}
          onClick={() => setIncoming((n) => Math.max(0, n - 4))}
        >
          Remove four events
        </button>
        <button
          type="button"
          className={cls}
          aria-pressed={bounded}
          onClick={() => setBounded((v) => !v)}
        >
          Bounded queue: {bounded ? "on" : "off"}
        </button>
        <button
          type="button"
          className={cls}
          onClick={() => {
            setIncoming(12);
            setBounded(true);
          }}
        >
          Reset
        </button>
      </Buttons>
      <ol className="l10n-trace">
        <li>
          <strong>Arrived</strong>
          <span>{incoming}</span>
        </li>
        <li>
          <strong>Queued</strong>
          <span>{result.queued}</span>
        </li>
        <li>
          <strong>Over capacity</strong>
          <span>{result.overflow}</span>
        </li>
      </ol>
      <Result>
        {result.overflow
          ? "Coalesce superseded status updates and resync; do not silently lose ordered commands."
          : "The sample queue fits."}{" "}
        A real service must measure lag and apply flow control.
      </Result>
    </Lab>
  );
}
export function PresenceLab() {
  const [now, setNow] = useState(0);
  const [last, setLast] = useState(0);
  return (
    <Lab
      name="Presence heartbeat lab"
      title="Is Ravi really online?"
      guide="Advance time in ten-second steps. A heartbeat resets the last-seen clock; after 30 seconds without one, treat presence as uncertain."
    >
      <Buttons label="Heartbeat controls">
        <button type="button" className={cls} onClick={() => setNow((n) => n + 10)}>
          Advance 10 seconds
        </button>
        <button type="button" className={cls} onClick={() => setLast(now)}>
          Receive heartbeat
        </button>
        <button
          type="button"
          className={cls}
          onClick={() => {
            setNow(0);
            setLast(0);
          }}
        >
          Reset
        </button>
      </Buttons>
      <ol className="l10n-trace">
        <li>
          <strong>Time</strong>
          <span>{now}s</span>
        </li>
        <li>
          <strong>Last heartbeat</strong>
          <span>{last}s</span>
        </li>
      </ol>
      <Result>
        {presence(now, last)} Background tabs and mobile sleep make exact presence impossible.
      </Result>
    </Lab>
  );
}
