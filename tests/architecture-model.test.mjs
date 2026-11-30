import assert from "node:assert/strict";
import { test } from "node:test";
import {
  adaptProduct,
  createProductSource,
  hasDependencyCycle,
  readProduct,
  reviewImpact,
} from "../src/lib/architecture-model.ts";

test("reverse dependency traversal contains cycles and isolates modular changes", () => {
  assert.equal(reviewImpact("tangled", "pricing").length, 6);
  assert.deepEqual(reviewImpact("modular", "pricing"), ["pricing", "cart", "checkout"]);
  assert.equal(hasDependencyCycle("tangled"), true);
  assert.equal(hasDependencyCycle("modular"), false);
  assert.deepEqual(reviewImpact("modular", "data"), ["data", "search", "products"]);
});

test("stable source contract supports fixture and adapted external formats", () => {
  assert.deepEqual(readProduct(createProductSource("fixture")), {
    state: "success",
    product: { name: "Mechanical keyboard", priceInPaise: 129900 },
  });
  assert.deepEqual(readProduct(createProductSource("legacy")), {
    state: "success",
    product: { name: "Wireless mouse", priceInPaise: 79900 },
  });
  assert.deepEqual(readProduct(createProductSource("missing")), { state: "empty" });
  assert.deepEqual(readProduct(createProductSource("invalid")), { state: "error" });
});

test("adapter rejects invalid and unsafe price data rather than coercing it", () => {
  for (const input of [
    undefined,
    {},
    { label: "", amount: 100 },
    { label: "Keyboard", amount: "100" },
    { label: "Keyboard", amount: -100 },
    { label: "Keyboard", amount: 1.5 },
    { label: "Keyboard", amount: Infinity },
  ]) {
    assert.throws(() => adaptProduct(input), /Invalid product response/);
  }
  assert.equal(adaptProduct(null), null);
});
