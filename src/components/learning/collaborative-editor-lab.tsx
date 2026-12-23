"use client";

import { useState } from "react";

type Op = { id: string; client: "Maya" | "Ravi"; character: string };
const ordered = (ops: Op[]) =>
  "C" +
  [...ops]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((op) => op.character)
    .join("") +
  "AT";

export function CollaborativeEditorLab() {
  const [ops, setOps] = useState<Op[]>([]);
  const [maya, setMaya] = useState<Op[]>([]);
  const [ravi, setRavi] = useState<Op[]>([]);
  const [offline, setOffline] = useState(false);
  const [counter, setCounter] = useState(0);

  function insert(client: "Maya" | "Ravi") {
    const next = counter + 1;
    const op: Op = {
      id: client === "Maya" ? "a-" + next : "b-" + next,
      client,
      character: client === "Maya" ? "R" : "S",
    };
    setCounter(next);
    setOps((current) => [...current, op]);
    if (client === "Maya") setMaya((current) => [...current, op]);
    else setRavi((current) => [...current, op]);
  }

  function sync() {
    setMaya(ops);
    setRavi(ops);
  }

  function reset() {
    setOps([]);
    setMaya([]);
    setRavi([]);
    setOffline(false);
    setCounter(0);
  }

  return (
    <section
      className="core-panel mdx-interaction web-lab"
      aria-label="Collaborative editor workshop"
    >
      <div className="story-mission">
        <span className="eyebrow">Shared document · Simulation</span>
        <strong>Two editors, concurrent insertions</strong>
        <p>
          Both start with CAT. Insertions use stable IDs and a deterministic ordering rule. This is
          a teaching model, not a full OT or CRDT implementation.
        </p>
      </div>
      <div className="core-row core-wrap" role="group" aria-label="Editor actions">
        <button type="button" className="fem-action" onClick={() => insert("Maya")}>
          Maya inserts R
        </button>
        <button type="button" className="fem-action" onClick={() => insert("Ravi")}>
          Ravi inserts S
        </button>
        <button type="button" className="fem-action" onClick={() => setOffline((value) => !value)}>
          {offline ? "Reconnect" : "Go offline"}
        </button>
        <button type="button" className="fem-action" disabled={offline} onClick={sync}>
          Deliver pending edits
        </button>
        <button type="button" className="fem-action" onClick={reset}>
          Reset
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="core-panel min-w-0 p-3">
          <strong>Maya&apos;s document</strong>
          <p aria-label={"Maya text " + ordered(maya)}>{ordered(maya)}</p>
        </div>
        <div className="core-panel min-w-0 p-3">
          <strong>Ravi&apos;s document</strong>
          <p aria-label={"Ravi text " + ordered(ravi)}>{ordered(ravi)}</p>
        </div>
      </div>
      <p role="status">
        {offline ? "Offline: operations are pending." : "Connected."}{" "}
        {ops.length - Math.min(maya.length, ravi.length)} operation(s) awaiting full delivery.
        {maya.length === ops.length && ravi.length === ops.length
          ? " Both replicas have converged."
          : " Replicas may temporarily differ."}
      </p>
      <p>
        <strong>What happened?</strong> Local edits appear immediately. Delivering operations
        updates both replicas to the same deterministic text, even when they were created
        concurrently. Real editors additionally need stable character identities, causality,
        acknowledgements, permissions and durable persistence.
      </p>
    </section>
  );
}
