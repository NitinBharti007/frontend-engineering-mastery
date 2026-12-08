"use client";

import { useState } from "react";
import { ArrowDown, Database, Heart, Package, ShoppingCart } from "lucide-react";
import { comparePriceCopies, parseProduct, sampleProduct } from "@/lib/data-model-lab";
import { StoryBeat } from "./learning-story";

export function NormalizationLab() {
  const [normalized, setNormalized] = useState(false);
  const [price, setPrice] = useState(sampleProduct.priceInPaise);
  const result = comparePriceCopies(price, normalized);
  const mismatch = result.catalogue.priceInPaise !== result.cart.product.priceInPaise;

  function choose(value: boolean) {
    setNormalized(value);
    setPrice(sampleProduct.priceInPaise);
  }

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Normalization lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · One product, three screens</span>
        <strong>Help Asha see consistent product information</strong>
        <p>Change the catalogue price. Compare copies with references to a shared entity.</p>
      </div>
      <StoryBeat
        person="asha"
        pose={mismatch ? "worried" : "happy"}
        quote={
          mismatch
            ? "Why is the price different in my cart?"
            : "The same product information appears in all three views."
        }
      />
      <div className="story-choice-grid" role="group" aria-label="Data representation">
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={!normalized}
          onClick={() => choose(false)}
        >
          Separate product copies
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={normalized}
          onClick={() => choose(true)}
        >
          Shared entity by ID
        </button>
      </div>
      <div className="web-flow-detail" role="status">
        <div className="architecture-provider-node">
          <Database size={22} aria-hidden="true" />
          <strong>{normalized ? "Product entity: p-42" : "Catalogue product copy"}</strong>
          <p>Current displayed price: Rs. {price / 100}</p>
        </div>
        <div className="architecture-provider-arrow">
          <ArrowDown size={18} aria-hidden="true" />
          <span>{normalized ? "Look up product ID" : "Independent snapshots"}</span>
        </div>
        <div className="data-model-views">
          <div className="architecture-impact-node">
            <Package size={20} aria-hidden="true" />
            <strong>Catalogue</strong>
            <p>Rs. {result.catalogue.priceInPaise / 100}</p>
          </div>
          <div className="architecture-impact-node">
            <ShoppingCart size={20} aria-hidden="true" />
            <strong>Cart · 2 items</strong>
            <p>Rs. {result.cart.product.priceInPaise / 100} each</p>
          </div>
          <div className="architecture-impact-node">
            <Heart size={20} aria-hidden="true" />
            <strong>Saved products</strong>
            <p>Rs. {result.saved.priceInPaise / 100}</p>
          </div>
        </div>
        <div className="story-insight">
          <strong>{mismatch ? "The copies disagree" : "The views agree"}</strong>
          <p>
            {normalized
              ? "Cart and saved entries refer to the same product ID. They keep their own metadata."
              : "Changing one copy does not automatically update the other copies."}
          </p>
          <p>
            {mismatch
              ? "The catalogue changed, but the cart and saved-product snapshots still contain the original price."
              : normalized
                ? "Every view resolves p-42 to the same current entity."
                : "All copies contain the original price. Agreement now does not guarantee agreement after an update."}
          </p>
          <p>
            Cart display estimate: {result.cart.quantity} × Rs.{" "}
            {result.cart.product.priceInPaise / 100} = Rs.{" "}
            {(result.cart.quantity * result.cart.product.priceInPaise) / 100}.
          </p>
        </div>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className="fem-action fem-action-primary core-smallbtn"
          onClick={() => setPrice(99900)}
        >
          Change price to Rs. 999
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          onClick={() => setPrice(sampleProduct.priceInPaise)}
        >
          Reset
        </button>
      </div>
      <p>This is a client display model. The service still owns the accepted purchase price.</p>
    </section>
  );
}

const samples = [
  { label: "Valid product", value: { id: "p-42", name: "Keyboard", priceInPaise: 129900 } },
  { label: "String price", value: { id: "p-42", name: "Keyboard", priceInPaise: "129900" } },
  { label: "Missing ID", value: { name: "Keyboard", priceInPaise: 129900 } },
  {
    label: "Extra field",
    value: { id: "p-42", name: "Keyboard", priceInPaise: 129900, extra: true },
  },
];

export function ContractValidationLab() {
  const [selected, setSelected] = useState(0);
  const [checked, setChecked] = useState(false);
  const [prediction, setPrediction] = useState<"accept" | "reject" | null>(null);
  let product: ReturnType<typeof parseProduct> | undefined;
  let error = "";
  if (checked) {
    try {
      product = parseProduct(samples[selected].value);
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Invalid response";
    }
  }

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Contract validation lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Protect the product card</span>
        <strong>Check unknown data before displaying it</strong>
        <p>Select a response, predict the result, then validate it.</p>
      </div>
      <StoryBeat
        person="ravi"
        pose={error ? "worried" : product ? "happy" : "think"}
        quote="A TypeScript type cannot prove that incoming data is valid."
      />
      <div className="story-choice-grid" role="group" aria-label="Response sample">
        {samples.map((sample, index) => (
          <button
            key={sample.label}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={selected === index}
            onClick={() => {
              setSelected(index);
              setChecked(false);
              setPrediction(null);
            }}
          >
            {sample.label}
          </button>
        ))}
      </div>
      <div className="story-choice-grid" role="group" aria-label="Predict validation outcome">
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={prediction === "accept"}
          disabled={checked}
          onClick={() => setPrediction("accept")}
        >
          Predict accepted
        </button>
        <button
          type="button"
          className="fem-action core-smallbtn"
          aria-pressed={prediction === "reject"}
          disabled={checked}
          onClick={() => setPrediction("reject")}
        >
          Predict rejected
        </button>
      </div>
      <div className="web-flow-detail" role="status">
        <div className="architecture-provider-node">
          <strong>Unknown response</strong>
          <code>{JSON.stringify(samples[selected].value)}</code>
        </div>
        <div className="architecture-provider-arrow">
          <ArrowDown size={18} aria-hidden="true" />
          <span>Runtime validation and field selection</span>
        </div>
        <div className="story-insight">
          <strong>{!checked ? "Awaiting validation" : product ? "Accepted" : "Rejected"}</strong>
          {product && <code>{JSON.stringify(product)}</code>}
          {error && <p>{error}</p>}
          {checked && prediction && (
            <p>
              {(prediction === "accept") === Boolean(product)
                ? "Prediction correct."
                : "Prediction did not match the validation result. Compare the input with the contract."}
            </p>
          )}
          <p>
            {product
              ? "Only the expected fields reach the product card."
              : error
                ? "Show a controlled error instead of displaying invalid data."
                : "The response has not been trusted yet."}
          </p>
        </div>
        <div className="architecture-provider-node">
          <strong>Product card preview</strong>
          {product ? (
            <>
              <p>{product.name}</p>
              <p>Rs. {product.priceInPaise / 100}</p>
              {selected === 3 && <p>The extra field was not passed to the card.</p>}
            </>
          ) : (
            <p>
              {checked ? "No product card: the input was rejected." : "Waiting for validation."}
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        className="fem-action fem-action-primary core-smallbtn"
        onClick={() => setChecked(true)}
      >
        Validate response
      </button>
      <p>Local sample data only. Client field selection does not secure a server response.</p>
    </section>
  );
}
