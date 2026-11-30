"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Database, Monitor, Server } from "lucide-react";
import { searchTimeline, type SearchScenario } from "@/lib/search-state-model";
import { StoryBeat, type StoryPose } from "./learning-story";

export function ArchitectureMap() {
  return (
    <figure className="architecture-map" aria-label="Product catalogue architecture">
      <div className="architecture-node">
        <Monitor aria-hidden="true" size={22} />
        <strong>Browser</strong>
        <div className="architecture-parts">
          <span>Search form</span>
          <span>Results view</span>
          <span>Search state and data controller</span>
        </div>
        <p>Owns input, loading and the displayed result.</p>
      </div>
      <div className="architecture-edge">
        <span>
          <ArrowDown size={18} aria-hidden="true" /> Search request
        </span>
        <span>
          <ArrowUp size={18} aria-hidden="true" /> Public result page
        </span>
      </div>
      <div className="architecture-node">
        <Server aria-hidden="true" size={22} />
        <strong>Catalogue service</strong>
        <p>Validates inputs, applies access rules and shapes the response.</p>
      </div>
      <div className="architecture-edge">
        <span>
          <ArrowDown size={18} aria-hidden="true" /> Bounded lookup
        </span>
        <span>
          <ArrowUp size={18} aria-hidden="true" /> Product records
        </span>
      </div>
      <div className="architecture-node">
        <Database aria-hidden="true" size={22} />
        <strong>Product database</strong>
        <p>Authoritative product data and availability at lookup time.</p>
      </div>
      <figcaption>
        Requests travel down; responses travel up. The browser does not access the database
        directly.
      </figcaption>
    </figure>
  );
}

const scenarios: { value: SearchScenario; label: string }[] = [
  { value: "success", label: "Matching product" },
  { value: "empty", label: "No results" },
  { value: "unavailable", label: "Service failure" },
  { value: "out-of-order", label: "Late response" },
];

export function SearchStateLab() {
  const [scenario, setScenario] = useState<SearchScenario>("out-of-order");
  const [protect, setProtect] = useState(true);
  const [step, setStep] = useState(0);
  const timeline = searchTimeline(scenario, protect);
  const snapshot = timeline[step];
  const stale = snapshot.items.length > 0 && snapshot.resultQuery !== snapshot.query;
  const phase = snapshot.phase;
  let screen = "Enter a search to start.";
  if (phase === "loading") screen = "Searching for products...";
  if (phase === "empty") screen = "No matching products. Try another search.";
  if (phase === "error") screen = "Service unavailable. Your search is preserved.";
  if (phase === "success") screen = "Showing results for " + snapshot.resultQuery + ".";
  let pose: StoryPose = "think";
  let quote = "I need a keyboard for my desk.";
  if (phase === "loading") {
    pose = step === 2 ? "tap" : "wait";
    quote = snapshot.query === "mouse" ? "Actually, I want a mouse." : "Let me find a keyboard.";
  } else if (stale) {
    pose = "worried";
    quote = "Wait, why is a keyboard showing? I searched for a mouse!";
  } else if (phase === "success") {
    pose = "happy";
    quote = snapshot.resultQuery === "mouse" ? "Great, that's the mouse!" : "That's my keyboard!";
  } else if (phase === "empty") {
    pose = "think";
    quote = "No matches? I'll try another search.";
  } else if (phase === "error") {
    pose = "worried";
    quote = "The shop couldn't load. At least my search is still here.";
  }
  const nextSnapshot = timeline[step + 1];
  const nextAction = nextSnapshot?.event.startsWith("Request")
    ? "Send " + nextSnapshot.query + " search"
    : "Receive response";

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Search state lab">
      <strong>Help Asha find the right product</strong>
      <p>Try the late response story. Change the protection setting and replay to spot the bug.</p>
      <div className="core-row core-wrap" role="group" aria-label="Search scenario">
        {scenarios.map((item) => (
          <button
            key={item.value}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={scenario === item.value}
            onClick={() => {
              setScenario(item.value);
              setStep(0);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {scenario === "out-of-order" && (
        <div className="core-row core-wrap" role="group" aria-label="Request protection">
          <button
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={protect}
            onClick={() => {
              setProtect(true);
              setStep(0);
            }}
          >
            Latest request only
          </button>
          <button
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={!protect}
            onClick={() => {
              setProtect(false);
              setStep(0);
            }}
          >
            Accept every response
          </button>
        </div>
      )}
      <div className="web-flow-detail" role="status">
        <div className="story-chapter">
          <span>Scene {step + 1}</span>
          <span>of {timeline.length}</span>
        </div>
        <StoryBeat person="asha" pose={pose} quote={quote} />
        <div className="search-demo">
          <span className="eyebrow">Shop preview</span>
          <div className="search-demo-input">
            <span>Search input</span>
            <strong>{snapshot.query || "(empty)"}</strong>
          </div>
          <p>{screen}</p>
          {phase === "loading" && (
            <div className="shop-loading" aria-hidden="true">
              <span />
              <span />
            </div>
          )}
          {snapshot.items.map((item) => (
            <div className="catalog-result-example story-product" key={item.name}>
              <svg viewBox="0 0 84 60" aria-hidden="true">
                {item.name === "Wireless mouse" ? (
                  <>
                    <rect x="23" y="4" width="38" height="52" rx="19" fill="#526779" />
                    <path d="M42 5V24M23 25H61" stroke="#d4e4ed" strokeWidth="2" />
                    <rect x="39" y="12" width="6" height="10" rx="3" fill="#92cbbd" />
                  </>
                ) : (
                  <>
                    <rect x="3" y="12" width="78" height="36" rx="5" fill="#526779" />
                    {Array.from({ length: 24 }, (_, index) => (
                      <rect
                        key={index}
                        x={8 + (index % 8) * 9}
                        y={17 + Math.floor(index / 8) * 9}
                        width="6"
                        height="6"
                        rx="1"
                        fill="#d4e4ed"
                      />
                    ))}
                  </>
                )}
              </svg>
              <div>
                <strong>{item.name}</strong>
                <p>{item.price}</p>
              </div>
            </div>
          ))}
          {stale && (
            <p className="search-demo-warning">Incorrect: the result belongs to an older query.</p>
          )}
        </div>
        <div className="lab-guide">
          <strong>{snapshot.event}</strong>
          <p>{snapshot.explanation}</p>
          <details className="story-details">
            <summary>See behind the screen</summary>
            <p>Latest request ID: {snapshot.requestId || "none"}</p>
            <p>Result query: {snapshot.resultQuery || "none"}</p>
          </details>
        </div>
      </div>
      <div className="core-row core-wrap">
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={step === 0}
          onClick={() => setStep((value) => value - 1)}
        >
          Previous event
        </button>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={step === timeline.length - 1}
          onClick={() => setStep((value) => value + 1)}
        >
          Next event: {nextSnapshot ? nextAction : "Story complete"}
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => setStep(0)}>
          Reset
        </button>
      </div>
      <p>Local teaching simulation. No real requests are sent.</p>
    </section>
  );
}
