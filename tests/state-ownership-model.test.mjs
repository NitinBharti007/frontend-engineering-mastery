import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addItem,
  removeItem,
  initialCart,
  checkoutTransition,
} from "../src/lib/state-ownership-model.ts";

test("separate copies can disagree while shared cart stays consistent", () => {
  assert.deepEqual(addItem(initialCart, "duplicate"), { quantity: 1, badge: 0 });
  const cart = addItem(addItem(initialCart, "shared"), "shared");
  assert.deepEqual(cart, { quantity: 2, badge: 2 });
  assert.deepEqual(removeItem(cart, "shared"), { quantity: 1, badge: 1 });
  assert.deepEqual(removeItem(initialCart, "shared"), initialCart);
  assert.deepEqual(initialCart, { quantity: 0, badge: 0 });
});

test("checkout guards duplicate and out-of-order events", () => {
  assert.equal(checkoutTransition("idle", "resolve"), "idle");
  assert.equal(checkoutTransition("idle", "submit"), "submitting");
  assert.equal(checkoutTransition("submitting", "submit"), "submitting");
  assert.equal(checkoutTransition("submitting", "reject"), "error");
  assert.equal(checkoutTransition("error", "submit"), "submitting");
  assert.equal(checkoutTransition("submitting", "resolve"), "success");
  assert.equal(checkoutTransition("success", "submit"), "success");
  assert.equal(checkoutTransition("success", "reject"), "success");
  assert.equal(checkoutTransition("error", "reset"), "idle");
});
