import assert from "node:assert/strict";
import { test } from "node:test";
import { phases, questions, studyTasks } from "../src/lib/core-data.ts";
import {
  emptyProgress,
  localDay,
  normalizeProgress,
  recordActivity,
  toggleChapterId,
  toggleId,
} from "../src/lib/progress-model.ts";

test("seven phases partition the curriculum without duplicates", () => {
  assert.equal(phases.length, 7);
  assert.deepEqual(
    phases.flatMap(({ ids }) => [...ids]),
    Array.from({ length: 20 }, (_, i) => i + 1),
  );
  assert.equal(questions.length, 6);
  assert.equal(studyTasks.length, 6);
});

test("invalid stored data cannot create invalid progress totals", () => {
  const raw = JSON.stringify({
    activities: ["quiz.01.01.internet", "quiz.01.01.internet", "bad", 1],
    chapters: ["01.01", "01.01", "bad", "21.01", null],
    modules: [20, 1, 1, 0, 21, "2", null],
    tasks: [0, 5, 6, 0],
    taskDay: "2026-11-26",
    reviewed: [6, 7, -1, 2],
    lesson: "true",
    lab: true,
  });
  assert.deepEqual(normalizeProgress(raw, "2026-11-26"), {
    activities: ["challenge.remove-duplicates", "quiz.01.01.internet"],
    chapters: ["01.01"],
    modules: [1, 20],
    tasks: [0, 5],
    taskDay: "2026-11-26",
    reviewed: [2, 6],
    lesson: false,
    lab: true,
  });
  for (const invalid of ["null", "[1]", "{", '"hello"']) {
    assert.deepEqual(normalizeProgress(invalid, "2026-11-26"), emptyProgress("2026-11-26"));
  }
});

test("daily tasks reset on the next local day without deleting other progress", () => {
  const state = {
    ...emptyProgress("2026-11-26"),
    activities: ["quiz.01.02.dns"],
    chapters: ["01.01"],
    modules: [1, 2],
    tasks: [0, 1],
    lesson: true,
    reviewed: [1],
  };
  assert.deepEqual(normalizeProgress(JSON.stringify(state), "2026-11-27"), {
    ...state,
    taskDay: "2026-11-27",
    tasks: [],
  });
  assert.equal(localDay(new Date(2026, 0, 3, 23)), "2026-01-03");
});

test("toggling progress is immutable and repeatable", () => {
  const before = [1, 3];
  assert.deepEqual(toggleId(before, 2), [1, 2, 3]);
  assert.deepEqual(toggleId(before, 1), [3]);
  assert.deepEqual(before, [1, 3]);
});

test("chapter completion is independent from module and sample lesson completion", () => {
  const ids = ["01.01"];
  assert.deepEqual(toggleChapterId(ids, "01.02"), ["01.01", "01.02"]);
  assert.deepEqual(toggleChapterId(ids, "01.01"), []);
  assert.deepEqual(toggleChapterId(ids, "invalid"), ids);
  assert.deepEqual(ids, ["01.01"]);
});

test("activity completion is idempotent and legacy lab progress migrates", () => {
  const before = ["quiz.01.02.dns"];
  const after = recordActivity(before, "challenge.remove-duplicates");
  assert.deepEqual(after, ["challenge.remove-duplicates", "quiz.01.02.dns"]);
  assert.deepEqual(recordActivity(after, "quiz.01.02.dns"), after);
  assert.deepEqual(recordActivity(after, "invalid"), after);
  assert.deepEqual(before, ["quiz.01.02.dns"]);
  assert.equal(normalizeProgress(JSON.stringify({ activities: after }), "").lab, true);
  assert.deepEqual(normalizeProgress(JSON.stringify({ lab: true }), "").activities, [
    "challenge.remove-duplicates",
  ]);
});
