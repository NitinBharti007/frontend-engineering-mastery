"use client";

import { useState } from "react";
import { Database, Monitor, Server } from "lucide-react";
import { catalogEstimate, type CatalogStrategy } from "@/lib/system-design-model";
import { MessageFlow, type Message } from "./web-fundamentals-labs";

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
      <strong>Trace the system boundaries</strong>
      <p>Follow a product search through the browser, service and database.</p>
      <div className="lab-guide">
        <strong>Try this first</strong>
        <p>Start with the normal response. Click Next message and follow each sender and receiver.</p>
        <p>Then select Service unavailable. Can the browser still receive an error response?</p>
      </div>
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
      <MessageFlow key={String(failed)} actors={actors} messages={messages} />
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

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Catalogue strategy lab">
      <strong>Choose a search architecture</strong>
      <p>Assume 500 bytes per record and up to 20 displayed records per search.</p>
      <div className="lab-guide">
        <strong>Predict before you click</strong>
        <p>Choose 200 products and Local filtering. Load first page, then Apply new search.</p>
        <p>Repeat for 100,000 products with Server filtering. Compare the transferred data.</p>
      </div>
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
        <div className="lab-guide">
          <strong>Why these numbers?</strong>
          <p>One request transfers {estimate.transferred} records at 500 bytes each.</p>
          <p>First-load estimate: {firstPayload}.</p>
          <p>{searchEffect}</p>
          <p>Visible records and retained records are different quantities.</p>
        </div>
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
              <p>Numbered cells represent visible result records, not real products.</p>
            </>
          )}
        </div>
      </div>
      <div className="core-row core-wrap">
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
