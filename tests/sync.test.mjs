import assert from "node:assert/strict";
import { test } from "node:test";
import {
  emptyProgress,
  progressItems,
  itemsProgress,
  progressDelta,
  parseSyncPatch,
  parseSyncSnapshot,
  projectPatch,
} from "../src/lib/progress-model.ts";

const id = "12345678-1234-1234-1234-123456789abc";
const day = "2026-11-26";
const base = { items: ["m:1"], track: "standard", revision: 2, attempts: 0 };

test("completion keys round trip and daily tasks do not leak between dates", () => {
  const p = {
    ...emptyProgress(day),
    modules: [1],
    chapters: ["01.01"],
    tasks: [0],
    reviewed: [1],
    activities: ["quiz.01.01.internet"],
    lesson: true,
  };
  assert.deepEqual(itemsProgress(progressItems(p), day), p);
  assert.deepEqual(itemsProgress(progressItems(p), "2026-11-27").tasks, []);
});

test("item deltas preserve unrelated remote updates and explicit undo", () => {
  const before = { ...emptyProgress(day), modules: [1] };
  const after = { ...before, modules: [2] };
  const delta = progressDelta(before, after);
  assert.deepEqual(delta, { add: ["m:2"], remove: ["m:1"] });
  assert.deepEqual(projectPatch({ ...base, items: ["m:1", "m:3"] }, { id, ...delta }).items, [
    "m:2",
    "m:3",
  ]);
});

test("patch validation rejects malformed, overlapping and destructive mixed operations", () => {
  const valid = { id, add: ["m:2"], remove: [] };
  assert.deepEqual(parseSyncPatch(valid), valid);
  for (const patch of [
    { ...valid, id: "bad" },
    { ...valid, add: ["m:21"] },
    { ...valid, remove: ["m:2"] },
    { ...valid, resetRevision: 2 },
    { ...valid, track: "bad" },
    { ...valid, attempt: { activityId: "bad", passed: true } },
  ]) {
    assert.equal(parseSyncPatch(patch), null);
  }
});

test("reset preserves preference and practice history; failed attempt does not complete activity", () => {
  const reset = projectPatch(
    { ...base, attempts: 4 },
    { id, add: [], remove: [], resetRevision: 2 },
  );
  assert.deepEqual(reset, { ...base, items: [], attempts: 4 });
  const attempt = projectPatch(base, {
    id,
    add: [],
    remove: [],
    attempt: { activityId: "quiz.01.01.internet", passed: false },
  });
  assert.equal(attempt.attempts, 1);
  assert.deepEqual(attempt.items, base.items);
  assert.equal(parseSyncSnapshot({ ...base, revision: -1 }), null);
});
