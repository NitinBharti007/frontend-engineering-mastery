import assert from "node:assert/strict";
import { test } from "node:test";
import {
  budgetReport,
  changePath,
  closeEditor,
  frameInterval,
  gradeVital,
  initialMemory,
  layoutOperations,
  openEditor,
  percentile75,
  pipelineStages,
  readAfterWriteGroups,
  vitalVisits,
  workSchedule,
} from "../src/lib/browser-performance-lab.ts";

test("pipeline separates style, layout, paint and composition", () => {
  assert.deepEqual(
    pipelineStages.map((stage) => stage.label),
    ["HTML", "CSS", "Style", "Layout", "Paint", "Composite"],
  );
  assert.equal(changePath("width").after - changePath("width").before, 36);
  assert.ok(changePath("width").stages.includes("Layout"));
  assert.ok(!changePath("color").stages.includes("Layout"));
  assert.equal(changePath("transform").after, changePath("transform").before);
});

test("both layout strategies contain the same six writes and reads but different groups", () => {
  for (const strategy of ["alternating", "batched"]) {
    const ops = layoutOperations(strategy);
    assert.equal(ops.filter((op) => op.kind === "write").length, 6);
    assert.equal(ops.filter((op) => op.kind === "read").length, 6);
    assert.equal(readAfterWriteGroups(ops), strategy === "alternating" ? 6 : 1);
  }
});

test("yielding exposes an earlier modeled opportunity for a click with unchanged compute work", () => {
  const blocking = workSchedule("blocking");
  const yielding = workSchedule("yielding");
  assert.equal(blocking.wait, 62);
  assert.equal(yielding.wait, 2);
  assert.equal(blocking.latency, 70);
  assert.equal(yielding.latency, 10);
  for (const schedule of [blocking, yielding]) {
    assert.equal(
      schedule.segments
        .filter((segment) => segment.kind === "work")
        .reduce((sum, segment) => sum + segment.end - segment.start, 0),
      72,
    );
    assert.equal(schedule.segments.at(-1).end, 80);
  }
  assert.equal(frameInterval(60).toFixed(2), "16.67");
  assert.equal(frameInterval(120).toFixed(2), "8.33");
  assert.equal(frameInterval(200), 5);
  assert.throws(() => frameInterval(0), RangeError);
});

test("memory fixture bounds visits and only retains closed-editor objects in the unsafe mode", () => {
  for (const mode of ["retain", "release"]) {
    let state = initialMemory();
    for (let index = 0; index < 8; index++) state = closeEditor(openEditor(state), mode);
    assert.equal(state.visits, 5);
    assert.equal(state.active, false);
    assert.equal(state.retained, mode === "retain" ? 15 : 0);
  }
});

test("nearest-rank sample percentile and threshold edges are correct", () => {
  assert.equal(percentile75([8, 3, 1, 6, 5, 2, 4, 7]), 6);
  assert.throws(() => percentile75([]), RangeError);
  assert.equal(gradeVital("lcp", 2500), "Good");
  assert.equal(gradeVital("lcp", 4000), "Needs improvement");
  assert.equal(gradeVital("lcp", 4001), "Poor");
  assert.equal(gradeVital("inp", 200), "Good");
  assert.equal(gradeVital("inp", 500), "Needs improvement");
  assert.equal(gradeVital("inp", 501), "Poor");
  assert.equal(gradeVital("cls", 0.1), "Good");
  assert.equal(gradeVital("cls", 0.25), "Needs improvement");
  assert.equal(gradeVital("cls", 0.26), "Poor");
});

test("vital fixes change only the intended synthetic metric", () => {
  const baseline = vitalVisits("baseline");
  assert.equal(percentile75(baseline.lcp), 4200);
  assert.equal(percentile75(baseline.inp), 340);
  assert.equal(percentile75(baseline.cls), 0.28);
  for (const [scenario, metric] of [
    ["image", "lcp"],
    ["input", "inp"],
    ["stable", "cls"],
  ]) {
    const visits = vitalVisits(scenario);
    assert.equal(gradeVital(metric, percentile75(visits[metric])), "Good");
    for (const other of ["lcp", "inp", "cls"].filter((id) => id !== metric))
      assert.deepEqual(visits[other], baseline[other]);
  }
  const all = vitalVisits("all");
  for (const metric of ["lcp", "inp", "cls"])
    assert.equal(gradeVital(metric, percentile75(all[metric])), "Good");
});

test("hypothetical budget detects three regressions and accepts the repaired fixture", () => {
  assert.ok(budgetReport("baseline").every((row) => row.passed));
  assert.equal(budgetReport("regression").filter((row) => !row.passed).length, 3);
  assert.ok(budgetReport("repair").every((row) => row.passed));
});
