"use client";

import { useState } from "react";
import { Database, Monitor, Server } from "lucide-react";
import { catalogEstimate, type CatalogStrategy } from "@/lib/system-design-model";
import { MessageFlow, type Message } from "./web-fundamentals-labs";
import { StoryBeat } from "./learning-story";

const actors = [
  { name: "Browser", icon: Monitor },
  { name: "Catalogue API", icon: Server },
  { name: "Product database", icon: Database },
];

const success: Message[] = [
  {
    from: 0,
    to: 1,
    title: "Request matching products",
    payload: "GET /api/products?query=keyboard&limit=20",
    explanation: "The browser owns the search input. The service validates the query and limit.",
  },
  {
    from: 1,
    to: 2,
    title: "Look up permitted products",
    payload: "query: keyboard · limit: 20",
    explanation:
      "The service asks its data layer for a bounded page. No raw database access is exposed.",
  },
  {
    from: 2,
    to: 1,
    title: "Return product data",
    payload: "p-42 · Mechanical keyboard · 129900 paise",
    explanation: "The database provides the product record. The service prepares public fields.",
  },
  {
    from: 1,
    to: 0,
    title: "Deliver a successful response",
    payload: "200 OK · 1 product · nextCursor: null",
    explanation: "The browser can accept and render the current query result.",
  },
];

const unavailable: Message[] = [
  success[0],
  {
    from: 1,
    to: 0,
    title: "Service unavailable",
    payload: "503 Service Unavailable",
    explanation: "An HTTP error response arrives. Keep the query and show a safe retry option.",
  },
];

export function SystemDesignFlowLab() {
  const [failed, setFailed] = useState(false);
  const messages = failed ? unavailable : success;
  return (
    <section
      className="core-panel mdx-interaction web-lab"
      aria-label="Catalogue architecture flow"
    >
      <strong>Follow Asha&apos;s search</strong>
      <p>Click Next message to follow her order. Then try Service unavailable.</p>
      <div className="core-row core-wrap" role="group" aria-label="Response scenario">
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={!failed}
          onClick={() => setFailed(false)}
        >
          Normal response
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={failed}
          onClick={() => setFailed(true)}
        >
          Service unavailable
        </button>
      </div>
      <MessageFlow
        key={String(failed)}
        actors={actors}
        messages={messages}
        renderScene={(message, index) => {
          if (index === 0) {
            return <StoryBeat person="asha" pose="tap" quote="I need a keyboard. Let me search." />;
          }
          if (message.to === 0) {
            const quote = failed
              ? "Oh! The shop could not load my results."
              : "Found it! Rs. 1,299.";
            return <StoryBeat person="asha" pose={failed ? "worried" : "happy"} quote={quote} />;
          }
          return (
            <StoryBeat person="ravi" pose="explain" quote="The service checks the product records.">
              <p>
                The code does this automatically. Ravi is explaining it, not handling each request.
              </p>
            </StoryBeat>
          );
        }}
      />
    </section>
  );
}

export function CatalogStrategyLab() {
  const [records, setRecords] = useState(200);
  const [strategy, setStrategy] = useState<CatalogStrategy>("local");
  const [phase, setPhase] = useState(0);
  const estimate = catalogEstimate(records, strategy);
  const local = strategy === "local";
  const requests = phase === 0 ? 0 : 1 + (phase === 2 ? estimate.nextSearchRequests : 0);
  const totalBytes = requests * estimate.bytes;
  const retained = phase === 0 ? 0 : estimate.transferred;
  const summary = local
    ? "Local filtering reuses the downloaded catalogue."
    : "Server filtering requests a bounded result page for each new search.";
  const display = phase === 0 ? 0 : estimate.displayed;
  const allKB = (records * 500) / 1000;
  const allPayload = allKB >= 1000 ? allKB / 1000 + " MB" : allKB + " KB";
  const perRequest = estimate.bytes / 1000;
  const firstPayload = perRequest >= 1000 ? perRequest / 1000 + " MB" : perRequest + " KB";
  const searchEffect = local
    ? "The second search reuses the records already in memory."
    : "The second search needs another page from the server.";
  const transferredKB = totalBytes / 1000;
  const transferLabel =
    transferredKB >= 1000 ? transferredKB / 1000 + " MB" : transferredKB + " KB";
  const transferState =
    phase === 0 ? "Ready to transfer" : phase === 2 && local ? "Reused locally" : "Delivered";

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Catalogue strategy lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Choose a data strategy</span>
        <strong>Can Asha&apos;s phone carry the whole catalogue?</strong>
        <p>
          Predict which design transfers fewer bytes for 100,000 products. Load the first page,
          apply a new search, then switch strategies and compare.
        </p>
      </div>
      <StoryBeat
        person="asha"
        pose={phase === 0 ? "think" : "happy"}
        quote="I only want to see the products that match my search."
      >
        <p>Try a small shop, then a huge shop. Choose who should filter the products.</p>
      </StoryBeat>
      <p>In this model, each record is 500 bytes and the screen shows up to 20 results.</p>
      <div className="core-row core-wrap" role="group" aria-label="Catalogue size">
        {[200, 100000].map((size) => (
          <button
            key={size}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={records === size}
            onClick={() => {
              setRecords(size);
              setPhase(0);
            }}
          >
            {size === 200 ? "200 products" : "100,000 products"}
          </button>
        ))}
      </div>
      <div className="core-row core-wrap" role="group" aria-label="Filtering strategy">
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={local}
          onClick={() => {
            setStrategy("local");
            setPhase(0);
          }}
        >
          Local filtering
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={!local}
          onClick={() => {
            setStrategy("server");
            setPhase(0);
          }}
        >
          Server filtering
        </button>
      </div>
      <div className="web-flow-detail" role="status">
        <strong>{summary}</strong>
        <div className="story-transfer" data-mode={strategy} data-loaded={phase > 0}>
          <div className="story-transfer-end">
            <strong>Shop&apos;s catalogue</strong>
            <div className="story-books" aria-hidden="true">
              {Array.from({ length: records === 200 ? 4 : 12 }, (_, index) => (
                <i key={index} />
              ))}
            </div>
            <span>{records} products</span>
          </div>
          <div className="story-transfer-channel">
            <span className="story-transfer-direction" aria-hidden="true">
              {phase === 2 && local ? "↻" : "↓"}
            </span>
            <div className="story-parcel-lane">
              <div
                key={strategy + phase + records}
                className="story-parcel"
                data-travel={phase === 1 || (phase === 2 && !local)}
              >
                {phase === 0
                  ? "Not sent yet"
                  : phase === 2 && local
                    ? "No new transfer"
                    : firstPayload + " delivered"}
              </div>
            </div>
          </div>
          <div className="story-transfer-end">
            <strong>Asha&apos;s device</strong>
            <span>{retained} records currently retained</span>
            <span className="story-transfer-label">{transferState}</span>
          </div>
        </div>
        <div className="catalog-compare">
          <div>
            <span>Local filtering · first load</span>
            <strong>{allPayload}</strong>
          </div>
          <div>
            <span>Server filtering · first load</span>
            <strong>10 KB</strong>
          </div>
        </div>
        <div className="story-insight">
          <span className="eyebrow">What changed?</span>
          <strong>{transferLabel} transferred so far</strong>
          <p>
            {phase === 0
              ? "No data has moved yet. Predict how many records the first request will transfer."
              : phase === 1
                ? local
                  ? "The browser downloaded the entire catalogue before filtering it locally."
                  : "The service filtered the catalogue before sending only one result page."
                : searchEffect}
          </p>
          <p>
            {phase === 0
              ? "Both designs can show the same 20 results."
              : retained +
                " retained records produce " +
                display +
                " visible results. The browser may hold far more records than it displays."}
          </p>
        </div>
        <dl className="learning-state-grid">
          <div>
            <dt>Metadata transferred</dt>
            <dd>{totalBytes / 1000} KB</dd>
          </div>
          <div>
            <dt>Requests sent</dt>
            <dd>{requests}</dd>
          </div>
          <div>
            <dt>Records retained in browser</dt>
            <dd>{retained}</dd>
          </div>
          <div>
            <dt>Visible result records</dt>
            <dd>{display}</dd>
          </div>
        </dl>
        <details className="story-details">
          <summary>Why these numbers?</summary>
          <p>One request transfers {estimate.transferred} records at 500 bytes each.</p>
          <p>First-load estimate: {firstPayload}.</p>
          <p>{searchEffect}</p>
          <p>Visible records and retained records are different quantities.</p>
        </details>
        <div className="catalog-preview">
          {phase === 0 ? (
            <p>No results loaded yet.</p>
          ) : (
            <>
              <p>{phase === 1 ? "First search: keyboard" : "Second search: mouse"}</p>
              <div className="catalog-result-example">
                <strong>{phase === 1 ? "Mechanical keyboard" : "Wireless mouse"}</strong>
                <span>{phase === 1 ? "Rs. 1,299" : "Rs. 799"} · fictional result</span>
              </div>
              <div className="catalog-grid" aria-hidden="true">
                {Array.from({ length: display }, (_, index) => (
                  <span key={index}>{index + 1}</span>
                ))}
              </div>
              <p>The grid represents all 20 visible records, including the illustrated product.</p>
            </>
          )}
        </div>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={phase !== 0}
          onClick={() => setPhase(1)}
        >
          Load first page
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={phase !== 1}
          onClick={() => setPhase(2)}
        >
          Apply new search
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => setPhase(0)}>
          Reset
        </button>
      </div>
      <p>Assume at least 20 matches per query. No real requests or timings are measured.</p>
    </section>
  );
}
