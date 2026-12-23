"use client";

import { useState } from "react";

type Stage = "cart" | "conflict" | "review" | "pending" | "unknown" | "confirmed";

export function EcommerceCheckoutLab() {
  const [quantity, setQuantity] = useState(1);
  const [stock, setStock] = useState(1);
  const [stage, setStage] = useState<Stage>("cart");
  const [attempt, setAttempt] = useState(0);

  function reset() {
    setQuantity(1);
    setStock(1);
    setStage("cart");
    setAttempt(0);
  }

  return (
    <section
      className="core-panel mdx-interaction web-lab"
      aria-label="E-commerce checkout workshop"
    >
      <div className="story-mission">
        <span className="eyebrow">ShopHub · Checkout</span>
        <strong>One headphone left. Can Aarav buy it safely?</strong>
        <p>Simulate inventory conflicts and payment confirmation. No real orders are placed.</p>
      </div>
      <p role="status">
        Stage: {stage}. Stock: {stock}. Quantity: {quantity}. Attempt: {attempt}.
      </p>
      <div className="core-row core-wrap" role="group" aria-label="Cart quantity">
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setQuantity((value) => Math.min(5, value + 1));
            setStage("cart");
          }}
          disabled={stage === "pending" || stage === "unknown" || stage === "confirmed"}
        >
          Increase quantity
        </button>
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setQuantity((value) => Math.max(1, value - 1));
            setStage("cart");
          }}
          disabled={stage === "pending" || stage === "unknown" || stage === "confirmed"}
        >
          Decrease quantity
        </button>
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setStock(0);
            setStage("cart");
          }}
          disabled={stage === "pending" || stage === "unknown" || stage === "confirmed"}
        >
          Simulate sold out
        </button>
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setStock(1);
            setStage("cart");
          }}
          disabled={stage === "pending" || stage === "unknown" || stage === "confirmed"}
        >
          Restore stock
        </button>
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setStage(quantity > stock ? "conflict" : "review");
          }}
          disabled={stage === "pending" || stage === "unknown" || stage === "confirmed"}
        >
          Validate checkout
        </button>
      </div>
      {stage === "conflict" ? (
        <p role="alert">
          Stock conflict: requested {quantity}, available {stock}. Correct the cart.
        </p>
      ) : null}
      {stage === "review" ? (
        <div>
          <p>Server quote validated: ₹2,499. This is an illustrative quote.</p>
          <button
            type="button"
            className="fem-action"
            onClick={() => {
              setAttempt((value) => value + 1);
              setStage("pending");
            }}
          >
            Create payment attempt
          </button>
        </div>
      ) : null}
      {stage === "pending" || stage === "unknown" ? (
        <div>
          <p role="status">
            {stage === "pending"
              ? "Payment pending. No success is claimed."
              : "Payment outcome unknown. Check backend status before retrying."}
          </p>
          <div className="core-row core-wrap">
            <button type="button" className="fem-action" onClick={() => setStage("unknown")}>
              Simulate payment timeout
            </button>
            <button type="button" className="fem-action" onClick={() => setStage("confirmed")}>
              Backend confirms payment
            </button>
          </div>
        </div>
      ) : null}
      {stage === "confirmed" ? (
        <p role="status">Payment successful — backend verified attempt {attempt}.</p>
      ) : null}
      <button type="button" className="fem-action" onClick={reset}>
        Reset workshop
      </button>
      <p>
        <strong>Lesson:</strong> The browser can show a pending attempt, but only a verified backend
        order status permits success. Production needs idempotency and atomic inventory.
      </p>
    </section>
  );
}
