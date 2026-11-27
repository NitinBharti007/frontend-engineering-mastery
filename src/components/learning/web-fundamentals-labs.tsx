"use client";

import { useId, useState } from "react";

const sampleUrl = "https://shop.example.com:443/products?sort=price#reviews";
const baseUrl = "https://shop.example.com/catalog/";

export function UrlExplorer() {
  const id = useId();
  const [input, setInput] = useState(sampleUrl);
  let url: URL | undefined;
  try {
    if (input.trim()) {
      const parsed = new URL(input, baseUrl);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") url = parsed;
    }
  } catch {
    // Invalid input is a teaching state, not a runtime error.
  }
  const parts = url
    ? [
        ["Scheme", url.protocol],
        ["Hostname", url.hostname],
        ["Port", url.port || (url.protocol === "https:" ? "443 (default)" : "80 (default)")],
        ["Path", url.pathname],
        ["Query", url.search || "(none)"],
        ["Fragment", url.hash || "(none)"],
        ["Origin", url.origin],
        ["Resolved URL", url.href],
      ]
    : [];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Interactive URL explorer">
      <strong>Interactive URL explorer</strong>
      <label htmlFor={id}>Enter an HTTP(S) URL or relative reference</label>
      <input id={id} value={input} onChange={(event) => setInput(event.target.value)} />
      <p className="core-small core-muted">Relative base: {baseUrl}. No request is sent.</p>
      <div className="core-row core-wrap">
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => setInput("../orders?status=open")}
        >
          Try relative URL
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => setInput(sampleUrl)}
        >
          Reset
        </button>
      </div>
      {url ? (
        <dl className="learning-state-grid" aria-live="polite">
          {parts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p role="status">Enter a valid HTTP or HTTPS URL or relative reference.</p>
      )}
    </section>
  );
}

const hops = ["Browser", "Wi-Fi router", "ISP / network", "Server"];
const messages = ["Prepare request", "Forward packet", "Route packet", "Receive data"];

export function PacketJourneyLab() {
  const [step, setStep] = useState(0);
  const [loss, setLoss] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const dropped = loss && step === 2 && !recovered;
  const finished = step === hops.length - 1;
  function reset() {
    setStep(0);
    setRecovered(false);
  }
  function advance() {
    if (dropped) {
      setRecovered(true);
      return;
    }
    if (!finished) setStep(step + 1);
  }
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Packet journey simulation">
      <strong>Packet journey simulation</strong>
      <p className="core-small core-muted">
        A simplified teaching model of one packet and TCP recovery, not a real network trace.
      </p>
      <label className="core-row">
        <input
          type="checkbox"
          checked={loss}
          onChange={(event) => {
            setLoss(event.target.checked);
            reset();
          }}
        />
        Simulate packet loss
      </label>
      <div className="web-packet-track" aria-hidden="true">
        <div style={{ width: (step / (hops.length - 1)) * 100 + "%" }} />
      </div>
      <ol className="web-packet-hops">
        {hops.map((hop, index) => (
          <li key={hop} data-current={step === index} data-passed={step > index}>
            {hop}
          </li>
        ))}
      </ol>
      <p role="status">
        {dropped
          ? "Packet lost. In this model, TCP detects missing data and retransmits."
          : recovered && step === 2
            ? "Retransmitted data arrives; ordered delivery can continue."
            : messages[step] + ": " + hops[step]}
      </p>
      <div className="core-row core-wrap">
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={finished}
          onClick={advance}
        >
          {dropped ? "Retransmit" : "Next hop"}
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={reset}>
          Reset
        </button>
      </div>
    </section>
  );
}

export function DnsResolutionLab() {
  const [cached, setCached] = useState(false);
  const [step, setStep] = useState(0);
  const stages = cached
    ? ["Browser asks resolver", "Cached answer returned"]
    : [
        "Browser asks resolver",
        "Root referral",
        "Top-level domain referral",
        "Authoritative answer",
        "Resolver returns address",
      ];
  const done = step === stages.length - 1;
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="DNS resolution simulation">
      <strong>DNS resolution simulation</strong>
      <p className="core-small core-muted">
        Resolve shop.example.com using fictional records and documentation-only IP addresses.
      </p>
      <label className="core-row">
        <input
          type="checkbox"
          checked={cached}
          onChange={(event) => {
            setCached(event.target.checked);
            setStep(0);
          }}
        />
        Resolver has a valid cached answer
      </label>
      <ol className="web-dns-stages">
        {stages.map((stage, index) => (
          <li key={stage} aria-current={step === index ? "step" : undefined}>
            {stage}
          </li>
        ))}
      </ol>
      <p role="status">
        {done ? "A record: 192.0.2.10 (illustrative), TTL 300 seconds." : stages[step]}
      </p>
      <div className="core-row core-wrap">
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={done}
          onClick={() => setStep(step + 1)}
        >
          Next lookup step
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => setStep(0)}>
          Reset
        </button>
      </div>
    </section>
  );
}
