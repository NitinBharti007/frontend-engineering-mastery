import assert from "node:assert/strict";
import { test } from "node:test";
import {
  enqueue,
  readBoard,
  storageDecision,
  syncOperation,
  updateDecision,
} from "../src/lib/offline-lab.ts";
test("offline reading distinguishes missing and stale cached data", () => {
  assert.match(readBoard("offline", null), /unavailable/);
  assert.match(readBoard("offline", { version: 4, status: "doing", savedAt: 0 }), /possibly stale/);
});
test("queued operation IDs are stable and deduplicated", () => {
  const op = { id: "op-1", baseVersion: 4, status: "review" };
  assert.equal(enqueue(enqueue([], op), op).length, 1);
});
test("server rejects version conflicts without overwriting", () => {
  const result = syncOperation({ id: "op-1", baseVersion: 4, status: "review" }, 5, []);
  assert.equal(result.status, "conflict");
  assert.equal(result.version, 5);
});
test("replay of an accepted operation is idempotent", () => {
  const op = { id: "op-1", baseVersion: 4, status: "review" };
  assert.equal(syncOperation(op, 4, []).version, 5);
  assert.equal(syncOperation(op, 5, ["op-1"]).status, "already-applied");
});
test("storage protects pending edits", () => {
  assert.match(storageDecision(120, 100, true), /unsynced/);
  assert.match(storageDecision(120, 100, false), /Evict/);
});
test("updates wait for open editors and pending writes", () => {
  assert.match(updateDecision(true, false), /Wait/);
  assert.match(updateDecision(false, true), /Wait/);
  assert.match(updateDecision(false, false), /Safe/);
});
