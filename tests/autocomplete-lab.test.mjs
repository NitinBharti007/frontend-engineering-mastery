import assert from "node:assert/strict";
import { test } from "node:test";
import {
  acceptResponse,
  estimateRequests,
  nextIndex,
  normalizeQuery,
  searchState,
  suggest,
} from "../src/lib/autocomplete-lab.ts";
test("search normalizes, limits and matches", () => {
  assert.equal(normalizeQuery("  DESIGN  "), "design");
  assert.equal(suggest(" design ").length, 2);
  assert.equal(suggest("design", undefined, 1).length, 1);
  assert.deepEqual(suggest(""), []);
});
test("keyboard index wraps correctly", () => {
  assert.equal(nextIndex(-1, 1, 3), 0);
  assert.equal(nextIndex(0, -1, 3), 2);
  assert.equal(nextIndex(2, 1, 3), 0);
  assert.equal(nextIndex(-1, 1, 0), -1);
});
test("request identity blocks stale responses", () => {
  assert.equal(acceptResponse(1, 2), false);
  assert.equal(acceptResponse(2, 2), true);
  assert.deepEqual(estimateRequests(10, 2), { withoutDebounce: 10, withDebounce: 2 });
});
test("search states remain distinct", () => {
  assert.equal(searchState({ query: "", loading: false, error: false, results: [] }), "idle");
  assert.equal(searchState({ query: "x", loading: true, error: false, results: [] }), "loading");
  assert.equal(searchState({ query: "x", loading: false, error: true, results: [] }), "error");
  assert.equal(searchState({ query: "x", loading: false, error: false, results: [] }), "empty");
  assert.equal(
    searchState({ query: "design", loading: false, error: false, results: suggest("design") }),
    "results",
  );
});
