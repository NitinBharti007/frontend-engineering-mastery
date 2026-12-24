"use client";

import { useState } from "react";

const totalBytes = 12 * 1024 * 1024;
const chunkBytes = 3 * 1024 * 1024;
const chunkCount = totalBytes / chunkBytes;

export function ResumableTransferLab() {
  const [confirmed, setConfirmed] = useState<number[]>([]);
  const [pending, setPending] = useState<number | null>(null);
  const [offline, setOffline] = useState(false);
  const [message, setMessage] = useState("Choose Upload next chunk to begin.");
  const next = Array.from({ length: chunkCount }, (_, index) => index).find(
    (index) => !confirmed.includes(index),
  );
  const completed = confirmed.length === chunkCount;

  function upload() {
    if (offline || pending !== null || next === undefined) return;
    setPending(next);
    setMessage(`Chunk ${next + 1} is in flight. It is not yet confirmed by the server.`);
  }

  function settle(success: boolean) {
    if (pending === null) return;
    if (success) {
      setConfirmed((previous) => [...previous, pending].sort((a, b) => a - b));
      setMessage(`Server acknowledged chunk ${pending + 1}. Its offset is safe to resume from.`);
    } else {
      setMessage(`Chunk ${pending + 1} failed. Retry the same chunk with the same upload session.`);
    }
    setPending(null);
  }

  return (
    <section aria-label="Resumable transfer lab" className="core-panel mdx-interaction">
      <h3>Interactive lab: four-chunk upload</h3>
      <p>
        Simulate uploading a 12 MiB file in four 3 MiB chunks. Only server-acknowledged chunks count
        toward durable progress.
      </p>
      <div className="grid gap-2 sm:grid-cols-4">
        {Array.from({ length: chunkCount }, (_, index) => (
          <div key={index} className="rounded-lg border p-3">
            <strong>Chunk {index + 1}</strong>
            <p>
              {confirmed.includes(index)
                ? "Confirmed"
                : pending === index
                  ? "Uploading"
                  : "Waiting"}
            </p>
          </div>
        ))}
      </div>
      <p role="status">{message}</p>
      <p>
        Confirmed: {confirmed.length} of {chunkCount} chunks (
        {(confirmed.length * chunkBytes) / 1024 / 1024} MiB / 12 MiB)
      </p>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={offline}
          onChange={(event) => setOffline(event.target.checked)}
        />
        Simulate offline connection
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="fem-action fem-action-primary"
          disabled={offline || pending !== null || completed}
          onClick={upload}
        >
          Upload next chunk
        </button>
        <button
          type="button"
          className="fem-action"
          disabled={pending === null}
          onClick={() => settle(true)}
        >
          Server acknowledges
        </button>
        <button
          type="button"
          className="fem-action"
          disabled={pending === null}
          onClick={() => settle(false)}
        >
          Network failure
        </button>
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setPending(null);
            setMessage("Client reconnected and restored server-confirmed chunks.");
          }}
        >
          Reconnect / resume
        </button>
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setConfirmed([]);
            setPending(null);
            setOffline(false);
            setMessage("Upload session reset.");
          }}
        >
          Reset
        </button>
      </div>
      {completed ? (
        <p>
          All chunks acknowledged. A production client would now request finalization and checksum
          verification.
        </p>
      ) : null}
      <p>
        This is a local teaching simulation. Real resumable uploads require a server-side upload
        session, durable chunk receipts, and file integrity checks.
      </p>
    </section>
  );
}
