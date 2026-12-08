"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight, Folder, Layers, Monitor, Package, Plug } from "lucide-react";
import {
  architectureEdges,
  architectureNodes,
  createProductSource,
  hasDependencyCycle,
  readProduct,
  reviewImpact,
  type ArchitectureMode,
  type ProviderKind,
} from "@/lib/architecture-model";
import { StoryBeat, StoryProgress } from "./learning-story";

function nodeLabel(id: string) {
  return architectureNodes.find((node) => node.id === id)?.label ?? id;
}

export function ArchitectureImpactLab() {
  const [mode, setMode] = useState<ArchitectureMode>("tangled");
  const [step, setStep] = useState(0);
  const impact = reviewImpact(mode, "pricing");
  const reviewed = step === 0 ? [] : impact.slice(0, step);
  const complete = step === impact.length;
  const currentNode = impact[step - 1];
  const reachedThrough = architectureEdges[mode].find(
    ([consumer, dependency]) =>
      consumer === currentNode && reviewed.slice(0, -1).includes(dependency),
  );

  function selectMode(value: ArchitectureMode) {
    setMode(value);
    setStep(0);
  }

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Architecture impact lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · A small change, a big problem</span>
        <strong>Contain the impact of a cart pricing change</strong>
        <p>Change the cart rule. Follow which pieces of code depend on it.</p>
      </div>
      <StoryBeat
        person="ravi"
        pose={complete ? (mode === "tangled" ? "worried" : "happy") : "think"}
        quote={
          complete
            ? mode === "tangled"
              ? "Even the catalogue needs review. These imports are tangled!"
              : "Only pricing and its two consumers need review in this graph."
            : "The shop wants a new discount. How much code should I inspect?"
        }
      />
      <div className="story-choice-grid" role="group" aria-label="Architecture">
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={mode === "tangled"}
          onClick={() => selectMode("tangled")}
        >
          Tangled imports
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={mode === "modular"}
          onClick={() => selectMode("modular")}
        >
          Clear boundaries
        </button>
      </div>
      <div className="web-flow-detail" role="status">
        <div className="architecture-impact-grid">
          {architectureNodes.map((node) => {
            const affected = reviewed.includes(node.id);
            return (
              <div className="architecture-impact-node" data-review={affected} key={node.id}>
                <Layers size={19} aria-hidden="true" />
                <strong>{node.label}</strong>
                <p>{node.responsibility}</p>
                <span>
                  {affected ? "Review needed" : complete ? "Outside review set" : "Not reached yet"}
                </span>
              </div>
            );
          })}
        </div>
        <div className="story-insight">
          <strong>
            {reviewed.length} of {architectureNodes.length} modules reached
          </strong>
          <p>
            {step === 0
              ? "Start at cart pricing, then trace every module that imports it."
              : nodeLabel(impact[step - 1]) + " is now in the review set."}
          </p>
          {step === 1 && <p>Cart pricing is the changed module, so review starts here.</p>}
          {reachedThrough && (
            <p>
              {nodeLabel(reachedThrough[0])} imports {nodeLabel(reachedThrough[1])}, which is
              already in the review set. That dependency is why this consumer is reached.
            </p>
          )}
          {complete && (
            <p>
              {architectureNodes.length - reviewed.length} modules remain outside the modeled
              review set. This measures possible import impact, not proven bugs.
            </p>
          )}
          <p>{hasDependencyCycle(mode) ? "Circular import path detected." : "No import cycle."}</p>
        </div>
        <details className="story-details">
          <summary>Inspect the actual import graph</summary>
          <p>An arrow points from a consumer to the module it imports.</p>
          <div className="architecture-import-list">
            {architectureEdges[mode].map(([consumer, dependency]) => (
              <div key={consumer + dependency} className="architecture-import">
                <span>{nodeLabel(consumer)}</span>
                <ArrowRight size={16} aria-hidden="true" />
                <span>{nodeLabel(dependency)}</span>
              </div>
            ))}
          </div>
        </details>
        <p>Review needed does not mean broken. The graph models possible change impact.</p>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={step === 0}
          onClick={() => setStep((value) => value - 1)}
        >
          Previous
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => setStep(0)}>
          Reset
        </button>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={complete}
          onClick={() => setStep((value) => value + 1)}
        >
          {step === 0
            ? "Change cart pricing"
            : complete
              ? "Review complete"
              : "Trace next consumer"}
        </button>
      </div>
    </section>
  );
}

const boundaryTasks = [
  {
    title: "Make the Buy button easier to read",
    quote: "I cannot read the button clearly on my phone.",
    answer: 0,
    detail: "Change presentation and test contrast, focus and responsive layout.",
    example: "features/cart/ui/AddToCartButton.tsx",
  },
  {
    title: "Apply the discount rule",
    quote: "The discount should apply to the eligible cart total.",
    answer: 1,
    detail: "Keep the estimate in cart logic. The backend still validates the accepted price.",
    example: "features/cart/model/calculateTotal.ts",
  },
  {
    title: "Convert the product response",
    quote: "The service renamed its public product-name field.",
    answer: 2,
    detail: "Adapt and validate the external response at the data boundary.",
    example: "features/catalogue/data/productSource.ts",
  },
  {
    title: "Open the catalogue page",
    quote: "I want a link that opens the product catalogue.",
    answer: 3,
    detail: "Let the route compose the catalogue feature instead of owning all its internals.",
    example: "app/products/page.tsx",
  },
];

const boundaries = ["Presentation", "Feature logic", "Data access", "Route composition"];

export function BoundaryWorkshop() {
  const [task, setTask] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const current = boundaryTasks[task];
  const correct = choice === current.answer;

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Boundary workshop">
      <div className="story-mission">
        <span className="eyebrow">Mission · Give every change a home</span>
        <strong>{current.title}</strong>
        <p>Choose where Ravi should make this change.</p>
      </div>
      <StoryProgress current={task} labels={["Button", "Discount", "Response", "Route"]} />
      <StoryBeat
        person={task === 2 ? "ravi" : "asha"}
        pose={choice === null ? "explain" : correct ? "happy" : "think"}
        quote={current.quote}
      />
      <div className="story-choice-grid" role="group" aria-label="Choose a boundary">
        {boundaries.map((label, index) => (
          <button
            key={label}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={choice === index}
            onClick={() => setChoice(index)}
          >
            <Folder size={17} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <div className="story-insight" role="status">
        {choice === null ? (
          <p>Think about the reason for this change before choosing a folder.</p>
        ) : (
          <>
            <strong>
              {correct ? "That fits the responsibility." : "Try a different boundary."}
            </strong>
            <p>{current.detail}</p>
            {correct && <code>{current.example}</code>}
          </>
        )}
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={task === 0}
          onClick={() => {
            setTask(task - 1);
            setChoice(null);
          }}
        >
          Previous
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => {
            setTask(0);
            setChoice(null);
          }}
        >
          Reset
        </button>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={!correct || task === boundaryTasks.length - 1}
          onClick={() => {
            setTask(task + 1);
            setChoice(null);
          }}
        >
          {task === boundaryTasks.length - 1 && correct ? "Workshop complete" : "Next task"}
        </button>
      </div>
    </section>
  );
}

const providers: { kind: ProviderKind; label: string; raw: string }[] = [
  {
    kind: "fixture",
    label: "Test fixture",
    raw: '{ name: "Mechanical keyboard", priceInPaise: 129900 }',
  },
  {
    kind: "legacy",
    label: "Different service format",
    raw: '{ label: "Wireless mouse", amount: 79900 }',
  },
  {
    kind: "invalid",
    label: "Invalid response",
    raw: '{ label: "Wireless mouse", amount: "79900" }',
  },
  { kind: "missing", label: "Missing product", raw: "null" },
];

export function ProviderSwitchLab() {
  const [provider, setProvider] = useState<ProviderKind>("fixture");
  const [loaded, setLoaded] = useState(false);
  const selected = providers.find((item) => item.kind === provider) ?? providers[0];
  const result = loaded ? readProduct(createProductSource(provider)) : null;
  const success = result?.state === "success";
  const quote =
    result?.state === "error"
      ? "The response is invalid. I will show an error, not a wrong price."
      : success
        ? "The same product card works with a different source."
        : "Can we change the source without rewriting the screen?";

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Product provider lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Swap the data source</span>
        <strong>One product card, different providers</strong>
        <p>Choose a provider and load it. The card expects one stable product contract.</p>
      </div>
      <StoryBeat person="ravi" pose={success ? "happy" : "explain"} quote={quote} />
      <div className="story-choice-grid" role="group" aria-label="Product provider">
        {providers.map(({ kind, label }) => (
          <button
            key={kind}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={provider === kind}
            onClick={() => {
              setProvider(kind);
              setLoaded(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="web-flow-detail" role="status">
        <div className="architecture-provider-flow">
          <div className="architecture-provider-node">
            <Package size={22} aria-hidden="true" />
            <strong>Selected source</strong>
            <code>{selected.raw}</code>
          </div>
          <div className="architecture-provider-arrow">
            <ArrowDown size={20} aria-hidden="true" />
            <span>Read and normalize</span>
          </div>
          <div className="architecture-provider-node">
            <Plug size={22} aria-hidden="true" />
            <strong>Product source contract</strong>
            <code>Product or null; invalid input throws</code>
            <p>
              {provider === "fixture"
                ? "The fixture already matches the contract."
                : "The adapter validates and maps the external representation."}
            </p>
          </div>
          <div className="architecture-provider-arrow">
            <ArrowDown size={20} aria-hidden="true" />
            <span>Deliver accepted result</span>
          </div>
          <div className="search-demo">
            <Monitor size={22} aria-hidden="true" />
            <strong>Same product card</strong>
            {result === null && <p>Choose Load product to see the result.</p>}
            {result?.state === "empty" && <p>Product not found.</p>}
            {result?.state === "error" && <p>Could not load a valid product.</p>}
            {success && (
              <div className="catalog-result-example story-product">
                <svg viewBox="0 0 84 60" aria-hidden="true">
                  {provider === "fixture" ? (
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
                  ) : (
                    <>
                      <rect x="23" y="4" width="38" height="52" rx="19" fill="#526779" />
                      <path d="M42 5V24M23 25H61" stroke="#d4e4ed" strokeWidth="2" />
                    </>
                  )}
                </svg>
                <div>
                  <strong>{result.product.name}</strong>
                  <p>Rs. {result.product.priceInPaise / 100}</p>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="story-insight">
          <strong>Why this result?</strong>
          <p>
            {result === null
              ? "The source is selected, but the card has not received a result yet."
              : result.state === "empty"
                ? "The source returned null, which is an allowed empty result, not invalid data."
                : result.state === "error"
                  ? "The adapter rejected an invalid representation before it reached the card."
                  : provider === "fixture"
                    ? "The fixture already provides the expected name and price fields."
                    : "The adapter mapped the service fields label and amount to name and priceInPaise. The card did not need to change."}
          </p>
        </div>
        <p>Local functions and sample data, not real service requests.</p>
      </div>
      <div className="story-action-row">
        <button type="button" className="fem-action core-smallbtn" onClick={() => setLoaded(false)}>
          Reset
        </button>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={loaded}
          onClick={() => setLoaded(true)}
        >
          Load product
        </button>
      </div>
    </section>
  );
}

const solidTasks = [
  {
    letter: "S",
    title: "Single Responsibility Principle",
    quote: "A style change should not risk changing the discount.",
    options: ["Put pricing inside each product card", "Keep pricing in a focused function"],
    correct: 1,
    outcomes: ["Two cards duplicate a price rule.", "Both cards use the same tested estimate."],
    why: "Separate responsibilities that change for different reasons.",
  },
  {
    letter: "O",
    title: "Open-Closed Principle",
    quote: "Add express shipping without rewriting the total calculation.",
    options: ["Accept a shipping-price function", "Rewrite the total for every new option"],
    correct: 0,
    outcomes: ["Standard or express can be supplied.", "The stable total function keeps changing."],
    why: "Extend a known variation point without unnecessary edits to stable logic.",
  },
  {
    letter: "L",
    title: "Liskov Substitution Principle",
    quote: "The replacement product source must keep its promises.",
    options: ["Return any shape and hope the card works", "Preserve the product-source contract"],
    correct: 1,
    outcomes: [
      "A string amount violates the price contract.",
      "The same card can consume either source.",
    ],
    why: "A substitute must preserve behavior, not just satisfy a type name.",
  },
  {
    letter: "I",
    title: "Interface Segregation Principle",
    quote: "The price label only needs the public price.",
    options: ["Pass the price and currency it needs", "Require the whole administration service"],
    correct: 0,
    outcomes: [
      "A focused interface is easier to reuse.",
      "The label depends on unrelated operations.",
    ],
    why: "Do not force consumers to depend on operations they never use.",
  },
  {
    letter: "D",
    title: "Dependency Inversion Principle",
    quote: "Test catalogue logic without a real service.",
    options: [
      "Import a fixed network client in the rule",
      "Pass a product source through a contract",
    ],
    correct: 1,
    outcomes: [
      "The rule knows an infrastructure detail.",
      "The rule can use a fixture or a real adapter.",
    ],
    why: "High-level policy and concrete details depend on a suitable abstraction.",
  },
];

export function SolidWorkshop() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const task = solidTasks[index];
  const correct = choice === task.correct;
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="SOLID workshop">
      <div className="story-mission">
        <span className="eyebrow">Mission · Make code easier to change</span>
        <strong>{task.title}</strong>
        <p>Choose the design that solves the specific problem.</p>
      </div>
      <StoryProgress current={index} labels={solidTasks.map((item) => item.letter)} />
      <StoryBeat
        person="ravi"
        pose={choice === null ? "think" : correct ? "happy" : "worried"}
        quote={task.quote}
      />
      <div className="story-choice-grid" role="group" aria-label="Design choices">
        {task.options.map((option, position) => (
          <button
            key={option}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={choice === position}
            onClick={() => setChoice(position)}
          >
            {option}
          </button>
        ))}
      </div>
      <div className="story-insight" role="status">
        {choice === null ? (
          <p>Predict what will happen when the requirement changes.</p>
        ) : (
          <>
            <strong>
              {correct ? "Good design decision" : "This design creates extra coupling"}
            </strong>
            <p>{task.outcomes[choice]}</p>
            <p>{task.why}</p>
          </>
        )}
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={index === 0}
          onClick={() => {
            setIndex(index - 1);
            setChoice(null);
          }}
        >
          Previous
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => {
            setIndex(0);
            setChoice(null);
          }}
        >
          Reset
        </button>
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          disabled={!correct || index === solidTasks.length - 1}
          onClick={() => {
            setIndex(index + 1);
            setChoice(null);
          }}
        >
          {index === solidTasks.length - 1 && correct ? "Workshop complete" : "Next principle"}
        </button>
      </div>
    </section>
  );
}
