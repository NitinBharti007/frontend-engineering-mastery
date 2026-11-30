import assert from "node:assert/strict";
import { test } from "node:test";
import {
  comparePriceCopies,
  normalizeProducts,
  parseProduct,
  sampleProduct,
  selectProduct,
} from "../src/lib/data-model-lab.ts";

test("shared product references agree without changing cart quantity", () => {
  const copies = comparePriceCopies(99900, false);
  assert.equal(copies.cart.product.priceInPaise, 129900);
  const shared = comparePriceCopies(99900, true);
  assert.equal(shared.cart.product.priceInPaise, 99900);
  assert.equal(shared.cart.quantity, 2);
  assert.equal(shared.saved, shared.catalogue);
  assert.equal(sampleProduct.priceInPaise, 129900);
});

test("runtime contract rejects malformed prices and missing identity", () => {
  assert.deepEqual(parseProduct({ ...sampleProduct, extra: true }), sampleProduct);
  for (const priceInPaise of ["129900", -1, 1.5, Infinity, NaN]) {
    assert.throws(() => parseProduct({ ...sampleProduct, priceInPaise }), /integer price/);
  }
  assert.throws(() => parseProduct({ ...sampleProduct, id: "" }), /product ID/);
  assert.throws(() => parseProduct(null), /product object/);
});

test("normalized collection preserves first ID order and last supplied entity", () => {
  const updated = { ...sampleProduct, priceInPaise: 99900 };
  const result = normalizeProducts([sampleProduct, { ...sampleProduct, id: "p-43" }, updated]);
  assert.deepEqual(result.ids, ["p-42", "p-43"]);
  assert.equal(selectProduct(result.byId, "p-42"), updated);
  assert.equal(selectProduct(result.byId, "missing"), undefined);
});
