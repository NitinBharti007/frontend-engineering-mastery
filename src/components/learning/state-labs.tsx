"use client";

import { useState } from "react";
import { ShoppingCart, Package, ArrowDown } from "lucide-react";
import {
  addItem,
  removeItem,
  initialCart,
  checkoutTransition,
  type CartMode,
  type Checkout,
  type CheckoutEvent,
} from "@/lib/state-ownership-model";
import { StoryBeat } from "./learning-story";

export function CartOwnershipLab() {
  const [mode, setMode] = useState<CartMode>("duplicate");
  const [cart, setCart] = useState(initialCart);
  const badge = mode === "shared" ? cart.quantity : cart.badge;
  const mismatch = badge !== cart.quantity;

  function selectMode(value: CartMode) {
    setMode(value);
    setCart(initialCart);
  }

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Cart ownership lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · One cart, two views</span>
        <strong>Help Asha keep the cart consistent</strong>
        <p>Add an item, inspect both views, then switch ownership and repeat.</p>
      </div>
      <StoryBeat
        person="asha"
        pose={mismatch ? "worried" : cart.quantity ? "happy" : "think"}
        quote={
          mismatch
            ? "My cart has an item, but the badge says something different!"
            : cart.quantity
              ? "Both views agree. Now I can trust the display."
              : "I want to add a keyboard to my cart."
        }
      />
      <div className="story-choice-grid" role="group" aria-label="Cart state design">
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={mode === "duplicate"}
          onClick={() => selectMode("duplicate")}
        >
          Separate copies
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={mode === "shared"}
          onClick={() => selectMode("shared")}
        >
          Shared owner
        </button>
      </div>
      <div className="web-flow-detail" role="status">
        <div className="state-shop">
          <div className="core-row core-between core-wrap">
            <strong>Tech Shop</strong>
            <span className="state-cart-badge">
              <ShoppingCart size={20} aria-hidden="true" /> Cart badge: {badge}
            </span>
          </div>
          <div className="state-product">
            <Package size={32} aria-hidden="true" />
            <div>
              <strong>Mechanical keyboard</strong>
              <p>Rs. 1299 each</p>
            </div>
          </div>
          <div className="story-insight">
            <strong>Cart panel: {cart.quantity} items</strong>
            <p>Estimated total: Rs. {cart.quantity * 1299}</p>
          </div>
        </div>
        <div className="architecture-provider-node">
          <strong>{mode === "shared" ? "One quantity owner" : "Two independent values"}</strong>
          <p>
            {mode === "shared"
              ? "Both views read the same quantity. The total is calculated, not stored."
              : "The cart panel updates its quantity, but the separate badge copy stays unchanged."}
          </p>
        </div>
        <p>{mismatch ? "Bug: the views disagree." : "The views currently agree."}</p>
        <div className="story-insight">
          <strong>Read the two values</strong>
          <p>
            Cart quantity = {cart.quantity}; badge quantity = {badge}.{" "}
            {mismatch
              ? "The separate badge copy did not receive the cart update."
              : mode === "shared"
                ? "Both views derive their quantity from the same owner."
                : "The copies happen to match right now. Add an item to expose the problem."}
          </p>
          <p>
            Estimated total = {cart.quantity} × Rs. 1299 = Rs. {cart.quantity * 1299}.
          </p>
        </div>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          onClick={() => setCart((value) => addItem(value, mode))}
        >
          Add keyboard
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          disabled={cart.quantity === 0}
          onClick={() => setCart((value) => removeItem(value, mode))}
        >
          Remove one
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => setCart(initialCart)}
        >
          Reset
        </button>
      </div>
      <p>
        Illustrative client-side cart. A real checkout must validate prices and stock on the server.
      </p>
    </section>
  );
}

const stateTasks = [
  {
    title: "A product details dialog is open",
    answer: 0,
    detail: "Only that interface needs the value. Start with local state.",
  },
  {
    title: "The cart badge and cart panel need the quantity",
    answer: 1,
    detail: "They share one owner, such as their closest common parent or a scoped store.",
  },
  {
    title: "A product filter must survive sharing a link",
    answer: 2,
    detail: "Encode the filter in the URL so navigation and shared links preserve it.",
  },
  {
    title: "A theme preference should survive reloads",
    answer: 3,
    detail: "Persist a non-sensitive preference and restore it safely.",
  },
  {
    title: "Current product stock comes from the service",
    answer: 4,
    detail: "The service owns the stock. The client holds a potentially stale remote snapshot.",
  },
  {
    title: "The subtotal equals price multiplied by quantity",
    answer: 5,
    detail: "Derive the subtotal from its inputs instead of synchronizing another stored copy.",
  },
];
const homes = ["Local", "Shared", "URL", "Persisted", "Remote", "Derived"];

export function StateHomeLab() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const task = stateTasks[index];
  const correct = choice === task.answer;

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="State ownership workshop">
      <div className="story-mission">
        <span className="eyebrow">Mission · Find the owner</span>
        <strong>{task.title}</strong>
        <p>Choose the best starting home for this value.</p>
      </div>
      <StoryBeat
        person="ravi"
        pose={choice === null ? "think" : correct ? "happy" : "explain"}
        quote="Where should this value live, and who needs it?"
      />
      <div className="story-choice-grid" role="group" aria-label="State categories">
        {homes.map((home, position) => (
          <button
            key={home}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={choice === position}
            onClick={() => setChoice(position)}
          >
            {home}
          </button>
        ))}
      </div>
      <div className="story-insight" role="status">
        <strong>
          {choice === null ? "Make a prediction" : correct ? "Good starting point" : "Try again"}
        </strong>
        {choice !== null && (
          <>
            <p>
              You chose {homes[choice]}. The best starting category for this scenario is{" "}
              {homes[task.answer]}.
            </p>
            <p>{task.detail}</p>
          </>
        )}
        <p>
          Scenario {index + 1} of {stateTasks.length}
        </p>
      </div>
      <div className="story-action-row">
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
          disabled={!correct || index === stateTasks.length - 1}
          onClick={() => {
            setIndex(index + 1);
            setChoice(null);
          }}
        >
          {correct && index === stateTasks.length - 1 ? "Workshop complete" : "Next scenario"}
        </button>
      </div>
    </section>
  );
}

const checkoutStates: Checkout[] = ["idle", "submitting", "success", "error"];

export function CheckoutMachineLab() {
  const [state, setState] = useState<Checkout>("idle");
  const [event, setEvent] = useState<{
    action: CheckoutEvent;
    previous: Checkout;
    next: Checkout;
  } | null>(null);
  const [count, setCount] = useState(0);

  function send(action: CheckoutEvent) {
    const next = checkoutTransition(state, action);
    if (action === "submit" && next === "submitting" && state !== next) {
      setCount((value) => value + 1);
    }
    if (action === "reset") setCount(0);
    setEvent({ action, previous: state, next });
    setState(next);
  }

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Checkout state machine">
      <div className="story-mission">
        <span className="eyebrow">Mission · Prevent duplicate submission</span>
        <strong>Guide a checkout through success and failure</strong>
        <p>Submit once, try submitting again, then choose a service outcome.</p>
      </div>
      <StoryBeat
        person="asha"
        pose={state === "success" ? "happy" : state === "error" ? "worried" : "think"}
        quote={
          state === "submitting"
            ? "Did my order go through?"
            : state === "success"
              ? "The demo order is confirmed!"
              : state === "error"
                ? "The request failed. Can I retry safely?"
                : "I am ready to place the demo order."
        }
      />
      <div className="web-flow-detail" role="status">
        <div className="state-machine-grid">
          {checkoutStates.map((value) => (
            <div className="architecture-impact-node" data-review={state === value} key={value}>
              <strong>{value}</strong>
              <span>{state === value ? "Current state" : "Inactive"}</span>
            </div>
          ))}
        </div>
        <div className="architecture-provider-arrow">
          <ArrowDown size={18} aria-hidden="true" />
          <span>Most recent event</span>
        </div>
        <div className="story-insight">
          <strong>
            {event ? event.action + ": " + event.previous + " → " + event.next : "Ready to submit"}
          </strong>
          <p>
            {!event
              ? "No event has been sent. Predict what happens if you submit twice."
              : event.action === "reset"
                ? "Reset returns the model to idle and clears the submission count."
                : event.previous === event.next
                  ? "Event ignored: the current state does not allow this transition."
                  : event.next === "submitting"
                    ? "Event accepted: the model starts exactly one new submission."
                    : event.next === "success"
                      ? "Event accepted: the pending submission is confirmed."
                      : "Event accepted: the pending submission failed and can be retried in this model."}
          </p>
          <p>Accepted submissions: {count}</p>
          <p>
            {state === "submitting"
              ? "Another submit event cannot start a second operation in this model."
              : state === "error"
                ? "Retry is allowed. The production service must protect against duplicate orders."
                : "Only events permitted by the current state change it."}
          </p>
        </div>
      </div>
      <div className="story-choice-grid" role="group" aria-label="Checkout events">
        <button type="button" className="fem-action core-smallbtn" onClick={() => send("submit")}>
          Submit event
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => send("resolve")}>
          Service succeeds
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => send("reject")}>
          Service fails
        </button>
        <button type="button" className="fem-action core-smallbtn" onClick={() => send("reset")}>
          Reset
        </button>
      </div>
      <p>Events are manually simulated. No order, payment or real request is created.</p>
    </section>
  );
}
