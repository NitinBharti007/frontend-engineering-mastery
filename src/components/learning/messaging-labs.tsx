"use client";

import { useState } from "react";
import { StoryBeat } from "./learning-story";

type Delivery = "queued" | "sending" | "sent" | "delivered" | "read";
type ChatMessage = { clientId: string; serverId?: string; body: string; status: Delivery };

const button = "fem-action core-smallbtn";

/** A deterministic simulation: actions represent events, not real network traffic. */
export function MessagingDeliveryLab() {
  const [online, setOnline] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("Are you joining the call?");
  const [nextId, setNextId] = useState(1);
  const [lastEvent, setLastEvent] = useState("No message has been sent.");
  const pending = messages.some(
    (message) => message.status === "queued" || message.status === "sending",
  );

  function send() {
    const body = draft.trim();
    if (!body) return;
    const clientId = "local-" + nextId;
    setNextId((id) => id + 1);
    setMessages((current) => [
      ...current,
      { clientId, body, status: online ? "sending" : "queued" },
    ]);
    setDraft("");
    setLastEvent(
      online
        ? "Optimistic bubble created. The server has not confirmed it yet."
        : "Offline: the message is in a local queue, not delivered.",
    );
  }

  function reconnect() {
    setOnline(true);
    setMessages((current) =>
      current.map((message) =>
        message.status === "queued" ? { ...message, status: "sending" } : message,
      ),
    );
    setLastEvent(
      "Connection restored. Queued messages are ready to retry with the SAME client ID.",
    );
  }

  function acknowledge() {
    setMessages((current) =>
      current.map((message) =>
        message.status === "sending"
          ? { ...message, status: "sent", serverId: "server-" + message.clientId }
          : message,
      ),
    );
    setLastEvent("Server acknowledged the message. Duplicate acknowledgements do not add bubbles.");
  }

  function receipt(status: "delivered" | "read") {
    setMessages((current) =>
      current.map((message) => {
        if (!message.serverId) return message;
        if (status === "delivered" && message.status === "read") return message;
        return { ...message, status };
      }),
    );
    setLastEvent(
      status === "delivered"
        ? "Recipient device acknowledged delivery; the user may not have opened the chat."
        : "Recipient read receipt received, if their privacy settings allow it.",
    );
  }

  return (
    <section
      className="core-panel mdx-interaction web-lab"
      aria-label="Messaging delivery workshop"
    >
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Messaging architecture</span>
        <strong>Follow one message from draft to read</strong>
        <p>
          Send while online or offline. Predict what the bubble will show, then simulate server and
          recipient events.
        </p>
      </div>
      <StoryBeat
        person="asha"
        pose="think"
        quote="If the train loses signal, will Ravi receive my message twice?"
      />
      <p role="status">
        Connection: <strong>{online ? "Online" : "Offline"}</strong>
      </p>
      <div className="core-row core-wrap" role="group" aria-label="Connection controls">
        <button
          type="button"
          className={button}
          onClick={() => {
            setOnline(false);
            setLastEvent("Connection lost. Existing server acknowledgements stay intact.");
          }}
          disabled={!online}
        >
          Go offline
        </button>
        <button type="button" className={button} onClick={reconnect} disabled={online}>
          Reconnect
        </button>
      </div>
      <label htmlFor="messaging-lab-draft">Message to Ravi</label>
      <input
        id="messaging-lab-draft"
        className="w-full min-w-0 rounded-md border p-2"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        maxLength={160}
      />
      <button type="button" className={button} onClick={send} disabled={!draft.trim()}>
        Send message
      </button>
      <ul className="grid gap-2" aria-label="Simulated conversation" aria-live="polite">
        {messages.map((message) => (
          <li key={message.clientId} className="core-panel min-w-0 p-3">
            <p className="break-words">{message.body}</p>
            <small>
              {message.status} · {message.clientId}
              {message.serverId ? " · " + message.serverId : ""}
            </small>
          </li>
        ))}
      </ul>
      {messages.length === 0 && <p>No messages yet. Send one to begin.</p>}
      <div className="core-row core-wrap" role="group" aria-label="Server and recipient events">
        <button
          type="button"
          className={button}
          onClick={acknowledge}
          disabled={!online || !messages.some((message) => message.status === "sending")}
        >
          Server ACK
        </button>
        <button
          type="button"
          className={button}
          onClick={() => receipt("delivered")}
          disabled={!messages.some((message) => message.status === "sent")}
        >
          Device delivered
        </button>
        <button
          type="button"
          className={button}
          onClick={() => receipt("read")}
          disabled={!messages.some((message) => message.serverId && message.status !== "read")}
        >
          Read receipt
        </button>
      </div>
      <div className="story-insight" role="status">
        {lastEvent} {pending ? "Pending work remains." : "No pending sends."}
      </div>
      <p>
        <strong>Why it works:</strong> The local client ID keeps the bubble stable. In production
        the backend must deduplicate retries by sender, conversation and idempotency key. This lab
        is a simulation, not a real messaging service.
      </p>
    </section>
  );
}
