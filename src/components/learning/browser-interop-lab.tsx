"use client";

import { useState } from "react";

type Message = {
  type: "widget:resize" | "widget:ready";
  height?: number;
};

export function BrowserInteropLab() {
  const [trustedOrigin, setTrustedOrigin] = useState("https://widgets.example");
  const [incomingOrigin, setIncomingOrigin] = useState("https://widgets.example");
  const [messageType, setMessageType] = useState<Message["type"]>("widget:resize");
  const [height, setHeight] = useState(420);
  const [acceptedHeight, setAcceptedHeight] = useState(320);
  const [result, setResult] = useState("No message received yet.");

  function receive() {
    if (incomingOrigin !== trustedOrigin) {
      setResult("Rejected: message origin does not match the trusted widget origin.");
      return;
    }
    if (messageType === "widget:ready") {
      setResult("Accepted: trusted widget is ready.");
      return;
    }
    if (!Number.isInteger(height) || height < 120 || height > 800) {
      setResult("Rejected: resize height must be an integer between 120 and 800.");
      return;
    }
    setAcceptedHeight(height);
    setResult("Accepted: trusted widget requested a safe resize.");
  }

  return (
    <section
      className="core-panel mdx-interaction web-lab"
      aria-label="Embedded widget security lab"
    >
      <h3>Interactive lab: a third-party widget sends a message</h3>
      <p>
        A parent page embeds a booking widget. The widget asks the parent to
        resize its frame. Inspect what happens when the origin or payload is
        untrusted.
      </p>
      <div>
        <label htmlFor="widget-trusted-origin">Trusted origin</label>
        <select
          id="widget-trusted-origin"
          value={trustedOrigin}
          onChange={(event) => setTrustedOrigin(event.target.value)}
        >
          <option value="https://widgets.example">
            https://widgets.example
          </option>
          <option value="https://booking.example">
            https://booking.example
          </option>
        </select>
        <label htmlFor="widget-incoming-origin">Incoming message origin</label>
        <select
          id="widget-incoming-origin"
          value={incomingOrigin}
          onChange={(event) => setIncomingOrigin(event.target.value)}
        >
          <option value="https://widgets.example">
            https://widgets.example
          </option>
          <option value="https://booking.example">
            https://booking.example
          </option>
          <option value="https://attacker.example">
            https://attacker.example
          </option>
        </select>
        <label htmlFor="widget-message-type">Message type</label>
        <select
          id="widget-message-type"
          value={messageType}
          onChange={(event) =>
            setMessageType(event.target.value as Message["type"])
          }
        >
          <option value="widget:resize">widget:resize</option>
          <option value="widget:ready">widget:ready</option>
        </select>
        {messageType === "widget:resize" && (
          <div>
            <label htmlFor="widget-height">Requested height in pixels</label>
            <input
              id="widget-height"
              type="number"
              value={height}
              onChange={(event) => setHeight(Number(event.target.value))}
            />
          </div>
        )}
      </div>
      <button className="fem-action" type="button" onClick={receive}>
        Deliver simulated message
      </button>
      <p role="status">{result}</p>
      <div
        style={{
          border: "2px dashed currentColor",
          borderRadius: 8,
          height: Math.min(acceptedHeight, 320),
          maxWidth: "100%",
          overflow: "auto",
          padding: 12,
        }}
      >
        <strong>Embedded widget preview</strong>
        <p>Approved frame height: {acceptedHeight}px</p>
        <p>
          This preview is simulated. It does not create a real cross-origin
          iframe or send browser messages.
        </p>
      </div>
      <p>
        <strong>What changed?</strong> A trusted, valid resize changes the
        approved height. An unexpected origin or invalid height leaves the
        existing layout unchanged.
      </p>
    </section>
  );
}
