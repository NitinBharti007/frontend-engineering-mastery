"use client";

import { useState } from "react";
import { Monitor, Server } from "lucide-react";
import { httpVersions, transferTimeline, type HttpVersion } from "@/lib/http-transfer-model";
import { MessageFlow, type Message } from "./web-fundamentals-labs";

const actors = [
  { name: "Browser", icon: Monitor },
  { name: "Web server", icon: Server },
];

export function HttpExchangeLab() {
  const [missing, setMissing] = useState(false);
  const [sent, setSent] = useState(false);
  const target = missing ? "/products/999" : "/products/42";
  const body = missing ? '{"error":"Not found"}' : '{"id":42}';
  const request = [
    "GET " + target + " HTTP/1.1",
    "Host: shop.example.com",
    "Accept: application/json",
    "",
    "",
  ].join("\n");
  const response = [
    missing ? "HTTP/1.1 404 Not Found" : "HTTP/1.1 200 OK",
    "Content-Type: application/json",
    "Content-Length: " + body.length,
    "",
    body,
  ].join("\n");
  const result = missing
    ? "The server replied: the requested product is missing."
    : "The server replied with the representation of product 42.";
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="HTTP exchange inspector">
      <strong>Inspect a product request</strong>
      <p>Choose a resource, send the simulated request and inspect the actual example fields.</p>
      <label className="core-row">
        <input
          type="checkbox"
          checked={missing}
          onChange={(event) => {
            setMissing(event.target.checked);
            setSent(false);
          }}
        />
        Request a missing product
      </label>
      <div className="web-flow-detail">
        <strong>Browser request</strong>
        <pre className="learning-trace-code">{request}</pre>
        <p>GET retrieves a representation. The target identifies the product.</p>
      </div>
      <button
        type="button"
        className="fem-action fem-action-primary core-smallbtn"
        onClick={() => setSent(true)}
        disabled={sent}
      >
        Send request
      </button>
      {sent && (
        <div className="web-flow-detail" role="status">
          <strong>Server response</strong>
          <pre className="learning-trace-code">{response}</pre>
          <p>{result}</p>
        </div>
      )}
      <button type="button" className="fem-action core-smallbtn" onClick={() => setSent(false)}>
        Reset
      </button>
    </section>
  );
}

const tcp: Message[] = [
  {
    from: 0,
    to: 1,
    title: "Synchronize client sequence",
    payload: "SYN · SEQ 100",
    explanation: "The client proposes initial sequence number 100.",
  },
  {
    from: 1,
    to: 0,
    title: "Synchronize and acknowledge",
    payload: "SYN + ACK · SEQ 500 · ACK 101",
    explanation: "The server proposes 500 and expects the client's next sequence number 101.",
  },
  {
    from: 0,
    to: 1,
    title: "Connection established",
    payload: "ACK · SEQ 101 · ACK 501",
    explanation: "The client acknowledges the server's SYN. Both sides can exchange data.",
  },
];

export function TcpHandshakeLab() {
  const [interrupted, setInterrupted] = useState(false);
  const failed: Message[] = [
    { ...tcp[0], explanation: "The client sends a SYN but no reply arrives in this scenario." },
    {
      from: 0,
      to: 1,
      title: "Connection attempt interrupted",
      payload: "SYN retry (lost)",
      explanation: "No reply arrives. If retries fail, the connection times out.",
      error: true,
    },
  ];
  const messages = interrupted ? failed : tcp;
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="TCP handshake simulation">
      <strong>Establish a TCP connection</strong>
      <p>SEQ is sequence number; ACK is acknowledgment; SYN synchronizes sequence numbers.</p>
      <label className="core-row">
        <input
          type="checkbox"
          checked={interrupted}
          onChange={(event) => setInterrupted(event.target.checked)}
        />
        Interrupt the connection
      </label>
      <MessageFlow key={String(interrupted)} actors={actors} messages={messages} />
    </section>
  );
}

const tlsStart: Message[] = [
  {
    from: 0,
    to: 1,
    title: "ClientHello",
    payload: "TLS 1.3 · client key share",
    explanation: "The client offers supported versions and parameters for a fresh key exchange.",
  },
  {
    from: 1,
    to: 0,
    title: "ServerHello",
    payload: "TLS 1.3 · server key share",
    explanation: "The server selects parameters. Both sides derive handshake keys.",
  },
];

export function TlsHandshakeLab() {
  const [mismatch, setMismatch] = useState(false);
  const certificate: Message = {
    from: 1,
    to: 0,
    title: "Server identity and handshake proof",
    payload: mismatch ? "Certificate: other.example.com" : "Certificate: shop.example.com",
    explanation: mismatch
      ? "The identity does not match the requested hostname shop.example.com."
      : "In this model, the certificate chain, hostname, dates and handshake proof are valid.",
  };
  const failure: Message = {
    from: 0,
    to: 1,
    title: "Certificate rejected",
    payload: "TLS fatal alert",
    explanation: "The browser stops the handshake. No product request is sent.",
  };
  const success: Message[] = [
    {
      from: 0,
      to: 1,
      title: "Client Finished",
      payload: "Protected handshake proof",
      explanation: "The browser accepts the server identity and completes its handshake.",
    },
    {
      from: 0,
      to: 1,
      title: "Send protected request",
      payload: "Encrypted GET /products/42",
      explanation: "The application message is now protected in transit.",
    },
    {
      from: 1,
      to: 0,
      title: "Receive protected response",
      payload: "Encrypted HTTP response",
      explanation: "The browser decrypts the response using the negotiated traffic keys.",
    },
  ];
  const messages = [...tlsStart, certificate, ...(mismatch ? [failure] : success)];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="TLS handshake simulation">
      <strong>Authenticate the server</strong>
      <p>Host: shop.example.com. This is a model, not live certificate validation.</p>
      <label className="core-row">
        <input
          type="checkbox"
          checked={mismatch}
          onChange={(event) => setMismatch(event.target.checked)}
        />
        Use a mismatched certificate
      </label>
      <MessageFlow key={String(mismatch)} actors={actors} messages={messages} />
    </section>
  );
}

export function HttpVersionLab() {
  const [version, setVersion] = useState<HttpVersion>("HTTP/2");
  const [loss, setLoss] = useState(false);
  const [tick, setTick] = useState(0);
  const timeline = transferTimeline(version, loss);
  const end = timeline.length - 1;
  const step = timeline[tick];
  const sequential = version === "HTTP/1.0" || version === "HTTP/1.1";
  let summary = "QUIC streams deliver independently. Loss on A need not block B.";
  if (sequential) {
    summary = "B waits for A. HTTP/1.0 commonly opens another connection; HTTP/1.1 can reuse it.";
  } else if (version === "HTTP/2") {
    summary = "Both streams share one TCP connection. Missing bytes can delay both streams.";
  }
  const resources = [
    {
      name: "A · product image",
      received: step.imageReceived,
      total: 3,
      paused: step.imageRecovering,
      waiting: false,
    },
    {
      name: "B · stylesheet",
      received: step.styleReceived,
      total: 2,
      paused: step.styleBlocked,
      waiting: step.styleWaiting,
    },
  ];

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="HTTP version comparison">
      <strong>Compare two resource transfers</strong>
      <p>Choose a protocol and advance the illustrative timeline. Ticks are not milliseconds.</p>
      <div className="core-row core-wrap" role="group" aria-label="HTTP version">
        {httpVersions.map((item) => (
          <button
            key={item}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={item === version}
            onClick={() => {
              setVersion(item);
              setTick(0);
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <label className="core-row">
        <input
          type="checkbox"
          checked={loss}
          onChange={(event) => {
            setLoss(event.target.checked);
            setTick(0);
          }}
        />
        Simulate loss affecting image A
      </label>
      <div className="web-flow-detail" role="status">
        <strong>Logical tick {tick} / {end}</strong>
        {resources.map((item) => {
          let state = "Transferring";
          if (item.received === item.total) {
            state = "Complete";
          } else if (item.waiting) {
            state = "Waiting";
          } else if (item.paused) {
            state = "Loss recovery";
          }
          const pendingState = item.paused ? "blocked" : "pending";
          return (
            <div className="http-resource" key={item.name}>
              <div className="core-row core-between core-wrap">
                <strong>{item.name}</strong>
                <span>{state}</span>
              </div>
              <div className="http-chunks" aria-hidden="true">
                {Array.from({ length: item.total }, (_, index) => (
                  <span
                    key={index}
                    data-state={index < item.received ? "received" : pendingState}
                  >
                    {index + 1}
                  </span>
                ))}
              </div>
              <p>
                {item.received} of {item.total} pieces delivered
              </p>
            </div>
          );
        })}
      </div>
      <p>{summary}</p>
      <div className="core-row core-wrap">
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={tick === 0}
          onClick={() => setTick((value) => value - 1)}
        >
          Previous tick
        </button>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={tick === end}
          onClick={() => setTick((value) => value + 1)}
        >
          Next tick
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => setTick(0)}>
          Reset
        </button>
      </div>
    </section>
  );
}
