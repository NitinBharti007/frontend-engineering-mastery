"use client";
import { useState, type ReactNode } from "react";
import {
  enqueue,
  readBoard,
  storageDecision,
  syncOperation,
  updateDecision,
  type OfflineOperation,
} from "@/lib/offline-lab";
import { StoryBeat } from "./learning-story";
const btn = "fem-action core-smallbtn";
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
        <span className="eyebrow">Offline-first · Local experiment</span>
        <strong>{title}</strong>
        <p>{guide}</p>
      </div>
      <StoryBeat
        person="asha"
        pose="think"
        quote="Can I keep working safely when the train loses its connection?"
      />
      {children}
      <p>
        Fictional deterministic model. No service worker, network, storage or real account is
        modified.
      </p>
    </section>
  );
}
function Result({ children }: { children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      {children}
    </div>
  );
}
export function OfflineReadLab() {
  const [online, setOnline] = useState(true);
  const [cached, setCached] = useState(true);
  return (
    <Lab
      name="Offline reading lab"
      title="What can Asha read inside the tunnel?"
      guide="Toggle the connection and cached copy. Predict whether the board is usable."
    >
      <div className="story-choice-grid" role="group" aria-label="Connection and cache">
        <button className={btn} aria-pressed={online} onClick={() => setOnline((v) => !v)}>
          {online ? "Go offline" : "Go online"}
        </button>
        <button className={btn} aria-pressed={cached} onClick={() => setCached((v) => !v)}>
          {cached ? "Remove cached copy" : "Save cached copy"}
        </button>
      </div>
      <Result>
        {readBoard(
          online ? "online" : "offline",
          cached ? { version: 4, status: "doing", savedAt: 100 } : null,
        )}
      </Result>
      <p>
        Why: A service worker can cache an app shell, but it cannot invent missing task data. Cached
        content must be visibly marked stale.
      </p>
    </Lab>
  );
}
export function OfflineQueueLab() {
  const [queue, setQueue] = useState<OfflineOperation[]>([]);
  const [version, setVersion] = useState(4);
  const [seen, setSeen] = useState<string[]>([]);
  const [message, setMessage] = useState("No queued writes yet.");
  const [counter, setCounter] = useState(0);
  function add() {
    const id = "op-" + (counter + 1);
    setCounter(counter + 1);
    setQueue((q) => enqueue(q, { id, baseVersion: 4, status: "review" }));
    setMessage("Saved " + id + " locally; not confirmed by the server.");
  }
  function flush() {
    if (!queue.length) {
      setMessage("Nothing to sync.");
      return;
    }
    const op = queue[0];
    const result = syncOperation(op, version, seen);
    setMessage(result.message);
    if (result.status !== "conflict") {
      setVersion(result.version);
      setSeen((ids) => [...ids, op.id]);
      setQueue((q) => q.slice(1));
    }
  }
  return (
    <Lab
      name="Offline mutation queue lab"
      title="Queue first, then synchronize"
      guide="Queue an edit, simulate Ravi editing the server, then try syncing. Notice the conflict is never silently overwritten."
    >
      <div className="story-choice-grid" role="group" aria-label="Queue actions">
        <button className={btn} onClick={add}>
          Queue Asha edit
        </button>
        <button
          className={btn}
          onClick={() => {
            setVersion((v) => v + 1);
            setMessage("Ravi changed the server version.");
          }}
        >
          Ravi edits online
        </button>
        <button className={btn} onClick={flush}>
          Reconnect and sync
        </button>
        <button
          className={btn}
          onClick={() => {
            setQueue([]);
            setVersion(4);
            setSeen([]);
            setCounter(0);
            setMessage("Reset to version 4.");
          }}
        >
          Reset
        </button>
      </div>
      <p>
        Server version: {version} · Pending operations: {queue.length}
      </p>
      <Result>{message}</Result>
      <p>
        Why: A pending local edit is not a confirmed write. The server checks an operation ID and
        base version; conflicts need explicit resolution.
      </p>
    </Lab>
  );
}
export function StorageSafetyLab() {
  const [essential, setEssential] = useState(true);
  const [used, setUsed] = useState(120);
  return (
    <Lab
      name="Storage pressure lab"
      title="What should we evict?"
      guide="Simulate a fictional 100 MB budget. Unsynced edits are more valuable than downloadable images."
    >
      <div className="story-choice-grid" role="group" aria-label="Storage choices">
        <button className={btn} onClick={() => setUsed((v) => v + 40)}>
          Add 40 MB
        </button>
        <button className={btn} onClick={() => setUsed(80)}>
          Clear reproducible cache
        </button>
        <button className={btn} onClick={() => setEssential((v) => !v)}>
          {essential ? "Inspect downloadable cache" : "Inspect unsynced edits"}
        </button>
      </div>
      <p>
        Illustrative usage: {used} MB / 100 MB. Data:{" "}
        {essential ? "unsynced edits" : "downloadable cache"}.
      </p>
      <Result>{storageDecision(used, 100, essential)}</Result>
      <p>
        Why: Browser quotas vary and storage can be evicted. Do not promise permanent offline
        storage or erase unsynced work automatically.
      </p>
    </Lab>
  );
}
export function WorkerUpdateLab() {
  const [pending, setPending] = useState(true);
  const [editing, setEditing] = useState(false);
  return (
    <Lab
      name="Service worker update lab"
      title="A new app version is waiting"
      guide="Decide when to activate an updated service worker without disrupting Asha's work."
    >
      <div className="story-choice-grid" role="group" aria-label="Update conditions">
        <button className={btn} onClick={() => setPending((v) => !v)} aria-pressed={pending}>
          {pending ? "Mark writes synced" : "Mark writes pending"}
        </button>
        <button className={btn} onClick={() => setEditing((v) => !v)} aria-pressed={editing}>
          {editing ? "Close editor" : "Open editor"}
        </button>
      </div>
      <Result>{updateDecision(pending, editing)}</Result>
      <p>
        Why: Installation and activation are different stages. Force-activating a waiting worker can
        interrupt open tabs; coordinate updates and preserve edits.
      </p>
    </Lab>
  );
}
