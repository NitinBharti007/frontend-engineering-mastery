import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accessLru,
  advanceCacheClock,
  initialHttpCache,
  initialLru,
  initialWorkspaceCache,
  invalidationSnapshot,
  productPrice,
  readHttpProduct,
  readWorkspace,
  staleRefresh,
} from "../src/lib/caching-lab.ts";

test("fresh hits, conditional 304 and changed representations have different costs", () => {
  let state = readHttpProduct(initialHttpCache(), "freshness");
  assert.equal(state.outcome, "200 OK");
  assert.equal(state.requests, 1);
  assert.equal(state.bodies, 1);
  state = readHttpProduct(state, "freshness");
  assert.equal(state.outcome, "Fresh cache hit");
  assert.equal(state.requests, 1);
  state = advanceCacheClock(state, 30);
  state = readHttpProduct(state, "freshness");
  assert.equal(state.outcome, "304 Not Modified");
  assert.equal(state.requests, 2);
  assert.equal(state.bodies, 1);
  assert.equal(state.sentTag, '"product-v1"');
  state = { ...state, revision: 2 };
  state = readHttpProduct(state, "freshness");
  assert.equal(productPrice(state.displayed), 1299);
  state = readHttpProduct(advanceCacheClock(state, 30), "freshness");
  assert.equal(state.outcome, "200 OK");
  assert.equal(productPrice(state.displayed), 1499);
  assert.equal(state.requests, 3);
  assert.equal(state.bodies, 2);
});

test("no-cache validates while no-store retains no representation", () => {
  let state = readHttpProduct(initialHttpCache(), "validate");
  state = readHttpProduct(state, "validate");
  assert.equal(state.outcome, "304 Not Modified");
  assert.equal(state.requests, 2);
  assert.equal(state.bodies, 1);
  state = readHttpProduct(initialHttpCache(), "no-store");
  state = readHttpProduct(state, "no-store");
  assert.equal(state.cached, null);
  assert.equal(state.sentTag, null);
  assert.equal(state.requests, 2);
  assert.equal(state.bodies, 2);
});

test("stale refresh preserves old data while pending and respects maximum display age", () => {
  assert.equal(staleRefresh("success", 2).visible, 1);
  assert.equal(staleRefresh("success", 3).visible, 2);
  assert.equal(staleRefresh("failure", 3).visible, 1);
  assert.equal(staleRefresh("failure", 4).visible, null);
  assert.equal(staleRefresh("success", 4).visible, 2);
});

test("resource-only keys collide, while workspace-scoped keys isolate fixture results", () => {
  let state = readWorkspace(initialWorkspaceCache(), "unsafe", "alpha");
  state = readWorkspace(state, "unsafe", "beta");
  assert.equal(state.title, "Design task API");
  assert.equal(state.hit, true);
  assert.equal(state.reads, 1);

  state = readWorkspace(initialWorkspaceCache(), "scoped", "alpha");
  state = readWorkspace(state, "scoped", "beta");
  assert.equal(state.title, "Plan beta release");
  assert.equal(state.hit, false);
  assert.equal(state.reads, 2);
  state = readWorkspace(state, "scoped", "alpha");
  assert.equal(state.title, "Design task API");
  assert.equal(state.reads, 2);
  assert.equal(Object.keys(state.entries).length, 2);
});

test("confirmed writes invalidate affected query membership without reloading members", () => {
  assert.equal(invalidationSnapshot("affected", 1).staleCount, 4);
  const pending = invalidationSnapshot("affected", 2);
  assert.equal(pending.rows.filter((row) => row.invalidated).length, 4);
  assert.equal(pending.refreshes, 0);
  const detail = invalidationSnapshot("detail", 3);
  assert.equal(detail.staleCount, 3);
  assert.equal(detail.refreshes, 1);
  const affected = invalidationSnapshot("affected", 3);
  assert.equal(affected.staleCount, 0);
  assert.equal(affected.refreshes, 4);
  assert.equal(affected.rows[1].value, "No tasks");
  assert.equal(affected.rows[4].value, "Ravi");
  assert.equal(affected.rows[4].invalidated, false);
});

test("least recently used eviction updates access order on a hit", () => {
  let state = initialLru();
  for (const key of ["A", "B", "A", "C"]) state = accessLru(state, key);
  assert.deepEqual(state.entries, ["A", "C"]);
  assert.equal(state.evicted, "B");
  assert.equal(state.hits, 1);
  assert.equal(state.misses, 3);
  state = accessLru(state, "B");
  assert.deepEqual(state.entries, ["C", "B"]);
  assert.equal(state.evicted, "A");
});
