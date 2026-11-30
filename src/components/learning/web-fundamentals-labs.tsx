"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Database, Globe, Monitor, Router, Server } from "lucide-react";

type Actor = { name: string; icon: typeof Monitor };
export type Message = {
  from: number;
  to: number;
  title: string;
  payload: string;
  explanation: string;
  error?: boolean;
};

const browser = { name: "Browser", icon: Monitor };
const server = { name: "Web server", icon: Server };
const resolver = { name: "DNS resolver", icon: Database };

function FlowEndpoint({ actor, label }: { actor: Actor; label: string }) {
  const Icon = actor.icon;
  return (
    <div className="web-flow-endpoint">
      <Icon size={24} aria-hidden="true" />
      <span>
        <small>{label}</small>
        <strong>{actor.name}</strong>
      </span>
    </div>
  );
}

export function MessageFlow({
  actors,
  messages,
  nextLabel = "Next message",
  renderScene,
}: {
  actors: Actor[];
  messages: Message[];
  nextLabel?: string;
  renderScene?: (message: Message, index: number) => ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [replay, setReplay] = useState(0);
  const step = messages[index];
  const last = index === messages.length - 1;

  useEffect(() => {
    if (!playing || last) return;
    const timer = window.setTimeout(() => setIndex((value) => value + 1), 3200);
    return () => window.clearTimeout(timer);
  }, [playing, last, index]);

  function select(value: number) {
    setPlaying(false);
    setIndex(value);
    setReplay((count) => count + 1);
  }

  const reverse = step.from > step.to;
  const local = step.from === step.to;
  const direction = reverse ? "up" : "down";
  const Direction = reverse ? ArrowUp : ArrowDown;
  const source = actors[step.from];
  const destination = actors[step.to];
  const receiverLabel = step.error ? "Intended receiver (not reached)" : "Receiver";

  return (
    <div className="web-flow">
      <div className="core-row core-between core-wrap">
        <span className="eyebrow">
          Step {index + 1} of {messages.length}
        </span>
        <span className="core-tag">{step.error ? "Delivery failed" : "Teaching simulation"}</span>
      </div>
      <div className="web-flow-actors" aria-label="Participants">
        {actors.map(({ name, icon: Icon }, position) => (
          <div
            key={name}
            data-active={position === step.from || position === step.to}
            className="web-flow-actor"
          >
            <Icon size={19} aria-hidden="true" />
            <span>{name}</span>
          </div>
        ))}
      </div>
      {renderScene?.(step, index)}
      {local ? (
        <div className="web-flow-stage" data-direction="local">
          <FlowEndpoint actor={source} label="Local processing" />
          <div className="web-render-preview">
            <small>Document markup</small>
            <code>{step.payload}</code>
            <ArrowDown size={20} aria-hidden="true" />
            <small>Rendered page</small>
            <div className="web-render-result">Products</div>
          </div>
        </div>
      ) : (
        <div className="web-flow-stage" data-direction={direction} data-error={Boolean(step.error)}>
          <FlowEndpoint
            actor={reverse ? destination : source}
            label={reverse ? receiverLabel : "Sender"}
          />
          <div className="web-flow-channel" aria-hidden="true">
            <span className="web-flow-line" />
            <div key={index + "-" + replay} className="web-flow-message">
              <Direction size={18} />
              <span>{step.payload}</span>
            </div>
          </div>
          <FlowEndpoint
            actor={reverse ? source : destination}
            label={reverse ? "Sender" : receiverLabel}
          />
        </div>
      )}
      <div className="web-flow-detail" role="status">
        <strong>{step.title}</strong>
        {local ? (
          <p>
            {source.name} processes <code>{step.payload}</code> locally. No message is sent.
          </p>
        ) : step.error ? (
          <p>
            The packet from {source.name} does not reach {destination.name}.
          </p>
        ) : (
          <p>
            {source.name} sends <code>{step.payload}</code> to {destination.name}.
          </p>
        )}
        <p>{step.explanation}</p>
      </div>
      <div className="web-flow-timeline" role="group" aria-label="Jump to step">
        {messages.map((message, position) => (
          <button
            key={position}
            type="button"
            aria-label={String(position + 1) + ". " + message.title}
            aria-pressed={position === index}
            data-past={position < index}
            onClick={() => select(position)}
          >
            {position + 1}
          </button>
        ))}
      </div>
      <div className="core-row core-wrap">
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={index === 0}
          onClick={() => select(index - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => {
            if (playing && !last) {
              setPlaying(false);
              return;
            }
            if (last) {
              setIndex(0);
              setReplay((count) => count + 1);
            }
            setPlaying(true);
          }}
        >
          {playing && !last ? "Pause" : last ? "Play again" : "Play"}
        </button>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={last}
          onClick={() => select(index + 1)}
        >
          {nextLabel}
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => select(0)}>
          Reset
        </button>
      </div>
    </div>
  );
}

const packetActors = [
  browser,
  { name: "Home router", icon: Router },
  { name: "Network router", icon: Globe },
  server,
];

const packetMessages: Message[] = [
  {
    from: 0,
    to: 1,
    title: "Your browser sends data",
    payload: "Data: GET /products",
    explanation:
      "The device sends data toward the network. The home router forwards packets, not web pages.",
  },
  {
    from: 1,
    to: 2,
    title: "The router forwards the packet",
    payload: "To 192.0.2.10: GET /products",
    explanation:
      "Routers use destination addresses and routing information to select the next hop.",
  },
  {
    from: 2,
    to: 3,
    title: "Server receives data",
    payload: "Data: GET /products",
    explanation:
      "The receiving endpoint reconstructs the byte stream and the application can process the request.",
  },
];

const lossMessages: Message[] = [
  ...packetMessages.slice(0, 2),
  {
    from: 2,
    to: 3,
    title: "Packet lost",
    payload: "GET /products (lost)",
    explanation:
      "The network may drop a packet. The sender does not receive the expected acknowledgment of the data.",
    error: true,
  },
  {
    from: 0,
    to: 3,
    title: "Retransmitted data",
    payload: "GET /products (retry)",
    explanation:
      "Transmission Control Protocol (TCP) can retransmit missing bytes after detecting loss. The route may differ.",
  },
  {
    from: 3,
    to: 0,
    title: "Server acknowledges receipt",
    payload: "Received request bytes",
    explanation:
      "The receiving transport confirms received bytes. This does not mean the web application succeeded.",
  },
];

export function PacketJourneyLab() {
  const [loss, setLoss] = useState(false);
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Packet journey simulation">
      <strong>Follow a packet through the Internet</strong>
      <p className="core-small core-muted">
        See how request data moves between devices. This is a simplified model, not a live trace.
      </p>
      <label className="core-row">
        <input type="checkbox" checked={loss} onChange={(event) => setLoss(event.target.checked)} />
        Simulate packet loss
      </label>
      <MessageFlow
        key={String(loss)}
        actors={packetActors}
        messages={loss ? lossMessages : packetMessages}
        nextLabel="Next hop"
      />
    </section>
  );
}

const dnsActors = [
  browser,
  resolver,
  { name: "Root server", icon: Server },
  { name: ".com name server", icon: Server },
  { name: "Authoritative server", icon: Server },
];

const dnsStart: Message = {
  from: 0,
  to: 1,
  title: "Browser asks resolver",
  payload: "Address for shop.example.com?",
  explanation:
    "The browser needs an address for the hostname, not the entire web address or its path.",
};

const dnsAnswer: Message = {
  from: 1,
  to: 0,
  title: "Browser receives the address",
  payload: "192.0.2.10",
  explanation:
    "The browser can now attempt a connection. This fictional A record has a Time To Live of 300 seconds.",
};

const dnsCold: Message[] = [
  dnsStart,
  {
    from: 1,
    to: 2,
    title: "Ask the root server",
    payload: "A shop.example.com?",
    explanation: "The root server identifies name servers responsible for the top-level domain.",
  },
  {
    from: 2,
    to: 1,
    title: "Root server returns a referral",
    payload: "Ask the .com name servers",
    explanation: "A referral tells the resolver where to ask next, not the website's address.",
  },
  {
    from: 1,
    to: 3,
    title: "Ask the .com name server",
    payload: "A shop.example.com?",
    explanation:
      "The top-level domain name server can direct the resolver to the domain's authoritative servers.",
  },
  {
    from: 3,
    to: 1,
    title: "Receive the authoritative referral",
    payload: "Ask example.com's name server",
    explanation: "The resolver now knows which name server is responsible for the domain.",
  },
  {
    from: 1,
    to: 4,
    title: "Request the address record",
    payload: "A shop.example.com?",
    explanation: "The resolver asks the authoritative name server for the IPv4 address record.",
  },
  {
    from: 4,
    to: 1,
    title: "Receive the DNS record",
    payload: "192.0.2.10; cache for 300 seconds",
    explanation:
      "The resolver receives the address record and can cache it for its allowed lifetime.",
  },
  dnsAnswer,
];

export function DnsResolutionLab() {
  const [cached, setCached] = useState(false);
  const summary = cached
    ? "Cached path: two messages. The resolver already knows the answer."
    : "Cold path: eight messages. The resolver follows referrals to find the answer.";
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="DNS resolution simulation">
      <strong>Find the address of a website</strong>
      <p className="core-small core-muted">
        Compare a first lookup with a cached answer. All records and addresses are fictional.
      </p>
      <label className="core-row">
        <input
          type="checkbox"
          checked={cached}
          onChange={(event) => setCached(event.target.checked)}
        />
        Resolver has a valid cached answer
      </label>
      <MessageFlow
        key={String(cached)}
        actors={dnsActors}
        messages={cached ? [dnsStart, dnsAnswer] : dnsCold}
        nextLabel="Next lookup step"
      />
      <p className="core-small core-muted">{summary}</p>
      <p className="core-small core-muted">
        Real lookups may reuse cached referrals or involve additional records.
      </p>
    </section>
  );
}

const sampleUrl = "https://shop.example.com:443/products?sort=price#reviews";
const baseUrl = "https://shop.example.com/catalog/";

export function UrlExplorer() {
  const id = useId();
  const [input, setInput] = useState(sampleUrl);
  const [active, setActive] = useState(0);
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
        { name: "Scheme", value: url.protocol, detail: "Chooses the communication protocol." },
        { name: "Hostname", value: url.hostname, detail: "Names the destination host." },
        {
          name: "Port",
          value: url.port || (url.protocol === "https:" ? "443 (default)" : "80 (default)"),
          detail:
            "Identifies the transport endpoint. Default ports are omitted in normalized URLs.",
        },
        { name: "Path", value: url.pathname, detail: "Identifies the requested resource." },
        {
          name: "Query",
          value: url.search || "(none)",
          detail: "Passes parameters to the resource.",
        },
        {
          name: "Fragment",
          value: url.hash || "(none)",
          detail: "Identifies a client-side location. It is not sent in the HTTP request target.",
        },
      ]
    : [];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Interactive URL explorer">
      <strong>Take a web address apart</strong>
      <label htmlFor={id}>Enter an HTTP or HTTPS URL or relative reference</label>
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
          onClick={() => setInput("https://api.example.com:8443/users?page=2")}
        >
          Try API address
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => {
            setInput(sampleUrl);
            setActive(0);
          }}
        >
          Reset
        </button>
      </div>
      {url ? (
        <>
          <div className="web-url-parts" role="group" aria-label="URL components">
            {parts.map((part, index) => (
              <button
                key={part.name}
                type="button"
                aria-pressed={active === index}
                onClick={() => setActive(index)}
              >
                <small>{part.name}</small>
                <code>{part.value}</code>
              </button>
            ))}
          </div>
          <div className="web-flow-detail" aria-live="polite">
            <strong>{parts[active].name}</strong>
            <p>{parts[active].detail}</p>
          </div>
          <dl className="learning-state-grid">
            <div>
              <dt>Origin</dt>
              <dd>{url.origin}</dd>
            </div>
            <div>
              <dt>Resolved URL</dt>
              <dd>{url.href}</dd>
            </div>
            <div>
              <dt>Request target</dt>
              <dd>{url.pathname + url.search}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p role="status">Enter a valid HTTP or HTTPS URL or relative reference.</p>
      )}
    </section>
  );
}

const requestActors = [browser, resolver, server];
const requestMessages: Message[] = [
  dnsStart,
  dnsAnswer,
  {
    from: 0,
    to: 2,
    title: "Establish a secure connection",
    payload: "Secure connection setup",
    explanation:
      "The browser and server exchange several messages to set up a secure connection. This step summarizes that exchange.",
  },
  {
    from: 0,
    to: 2,
    title: "Request the product page",
    payload: "GET /products",
    explanation:
      "Hypertext Transfer Protocol (HTTP) describes the requested resource and request semantics.",
  },
  {
    from: 2,
    to: 0,
    title: "Receive the response",
    payload: "200 OK; Content-Type: text/html",
    explanation:
      "The server returns response metadata and document bytes. A successful status is not proof of correct content.",
  },
  {
    from: 0,
    to: 0,
    title: "Render the document",
    payload: "<h1>Products</h1>",
    explanation:
      "The browser parses the document, discovers more resources, calculates layout and paints the page.",
  },
];

export function BrowserRequestLab() {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Browser request journey">
      <strong>From a web address to a visible page</strong>
      <p className="core-small core-muted">
        Follow a first visit to https://shop.example.com/products. Connection setup is simplified.
      </p>
      <MessageFlow actors={requestActors} messages={requestMessages} />
    </section>
  );
}
