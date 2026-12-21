"use client";
import { useState, type ReactNode } from "react";
import { StoryBeat } from "./learning-story";
import {
  advance,
  progress,
  retryChunk,
  selectMedia,
  validateFile,
  type Upload,
} from "@/lib/media-transfer-lab";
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
        <span className="eyebrow">Files and media · Local experiment</span>
        <strong>{title}</strong>
        <p>{guide}</p>
      </div>
      <StoryBeat
        person="asha"
        pose="think"
        quote="Can I safely upload a release demo and keep playback smooth?"
      />
      {children}
      <p>Deterministic fictional simulation: no files are read, uploaded, stored or streamed.</p>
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
export function UploadProgressLab() {
  const [upload, setUpload] = useState<Upload>({ uploaded: 0, total: 100, state: "idle" });
  return (
    <Lab
      name="Upload lifecycle lab"
      title="Watch a 100 MB upload"
      guide="Start, advance in chunks, pause, resume or cancel. Predict the next state before clicking."
    >
      <div className="story-choice-grid" role="group" aria-label="Upload controls">
        <button
          className={btn}
          onClick={() => setUpload((u) => ({ ...u, state: "uploading" }))}
          disabled={
            upload.state === "uploading" ||
            upload.state === "complete" ||
            upload.state === "cancelled"
          }
        >
          Start or resume
        </button>
        <button
          className={btn}
          onClick={() => setUpload((u) => advance(u, 25))}
          disabled={upload.state !== "uploading"}
        >
          Send 25 MB
        </button>
        <button
          className={btn}
          onClick={() => setUpload((u) => ({ ...u, state: "paused" }))}
          disabled={upload.state !== "uploading"}
        >
          Pause
        </button>
        <button
          className={btn}
          onClick={() => setUpload((u) => ({ ...u, state: "cancelled" }))}
          disabled={upload.state === "cancelled" || upload.state === "complete"}
        >
          Cancel
        </button>
        <button
          className={btn}
          onClick={() => setUpload({ uploaded: 0, total: 100, state: "idle" })}
        >
          Reset
        </button>
      </div>
      <progress value={upload.uploaded} max={upload.total} aria-label="Simulated upload progress" />
      <Result>
        {upload.state}: {progress(upload)}% sent ({upload.uploaded} of 100 MB). Upload completion
        still needs server verification.
      </Result>
      <p>
        Why: progress means bytes transferred, not that the backend validated, assembled or
        published the media.
      </p>
    </Lab>
  );
}
export function FileValidationLab() {
  const [kind, setKind] = useState("image/png");
  const [size, setSize] = useState(3);
  return (
    <Lab
      name="File validation lab"
      title="Reject unsafe or oversized input early"
      guide="Change the declared MIME type and file size. This is a precheck, not a security guarantee."
    >
      <div className="story-choice-grid" role="group" aria-label="File validation choices">
        <button className={btn} onClick={() => setKind("image/png")}>
          PNG
        </button>
        <button className={btn} onClick={() => setKind("application/x-msdownload")}>
          Executable
        </button>
        <button className={btn} onClick={() => setSize(3)}>
          3 MB
        </button>
        <button className={btn} onClick={() => setSize(25)}>
          25 MB
        </button>
      </div>
      <Result>
        {validateFile({ name: "demo", type: kind, size: size * 1024 * 1024 }, 10 * 1024 * 1024)}
      </Result>
      <p>
        Why: file extensions and browser-provided MIME types can be spoofed. The server checks
        actual bytes, limits, permissions and scanning policy.
      </p>
    </Lab>
  );
}
export function ResumableChunkLab() {
  const [accepted, setAccepted] = useState<number[]>([]);
  const [message, setMessage] = useState("No chunks accepted.");
  function send(chunk: number) {
    setMessage(retryChunk(accepted, chunk, 4));
    setAccepted((items) => (items.includes(chunk) ? items : [...items, chunk]));
  }
  return (
    <Lab
      name="Resumable chunk lab"
      title="Retry without duplicating a chunk"
      guide="Upload chunk 0, retry it, then upload the remaining pieces. Observe how stable chunk identity prevents duplicates."
    >
      <div className="story-choice-grid" role="group" aria-label="Chunk upload controls">
        {[0, 1, 2, 3].map((i) => (
          <button className={btn} key={i} onClick={() => send(i)}>
            Send chunk {i}
          </button>
        ))}
        <button
          className={btn}
          onClick={() => {
            setAccepted([]);
            setMessage("Reset upload session.");
          }}
        >
          Reset
        </button>
      </div>
      <Result>
        {message} Accepted: {accepted.length}/4.{" "}
        {accepted.length === 4
          ? "All parts present; server assembly and checksum remain."
          : "Missing parts must be sent."}
      </Result>
      <p>
        Why: retry only missing chunks after querying the server session. Never trust
        client-reported completion without integrity checks.
      </p>
    </Lab>
  );
}
export function AdaptiveMediaLab() {
  const [speed, setSpeed] = useState(3);
  const selected = selectMedia(speed, [0.4, 1.2, 2.5, 5]);
  return (
    <Lab
      name="Adaptive playback lab"
      title="Choose a video rendition"
      guide="Simulate a changing connection. A player can switch bitrate variants to reduce buffering."
    >
      <div className="story-choice-grid" role="group" aria-label="Connection speed">
        <button className={btn} onClick={() => setSpeed(0.8)}>
          Slow: 0.8 Mbps
        </button>
        <button className={btn} onClick={() => setSpeed(3)}>
          Medium: 3 Mbps
        </button>
        <button className={btn} onClick={() => setSpeed(9)}>
          Fast: 9 Mbps
        </button>
      </div>
      <Result>
        Estimated bandwidth: {speed} Mbps. Suggested rendition: {selected} Mbps.
      </Result>
      <p>
        Why: this simplified 70% headroom rule illustrates adaptation. Real players also consider
        buffer, device, codec and measured throughput.
      </p>
    </Lab>
  );
}
