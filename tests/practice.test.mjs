import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import {
  activityIds,
  challengeModes,
  challengeSpecs,
  isCorrectSelection,
  normalizePreview,
  allTestsPassed,
} from "../src/lib/practice-model.ts";

test("single and multiple answer checks require exact selections", () => {
  assert.equal(isCorrectSelection([1], 1), true);
  assert.equal(isCorrectSelection([0], 1), false);
  assert.equal(isCorrectSelection([1, 0], [0, 1]), true);
  assert.equal(isCorrectSelection([0], [0, 1]), false);
  assert.equal(isCorrectSelection([0, 0], [0, 1]), false);
  assert.equal(isCorrectSelection([], []), false);
  assert.equal(new Set(activityIds).size, activityIds.length);
});

test("preview responses enforce case identity and bounded output", () => {
  const tests = challengeSpecs.test.cases.map(({ name }) => ({ name, pass: true }));
  assert.equal(allTestsPassed(normalizePreview({ logs: [], tests }, "test"), "test"), true);
  assert.ok(normalizePreview({ tests: tests.slice(1) }, "test").error);
  assert.ok(
    normalizePreview({ tests: tests.map((item) => ({ ...item, pass: "yes" })) }, "test").error,
  );
  assert.equal(allTestsPassed({ logs: [], tests: [] }, "lesson"), false);
  const logs = Array.from({ length: 120 }, () => "x".repeat(1500));
  const result = normalizePreview({ logs }, "lesson");
  assert.equal(result.logs.length, 100);
  assert.equal(result.logs[0].length, 1000);
});

test("trusted practice registry provides passing solutions and failing starters", () => {
  // Execute only trusted repository fixtures. Never evaluate user submissions on the server.
  for (const mode of challengeModes) {
    const spec = challengeSpecs[mode];
    const name = spec.signature.split("(")[0];
    const solution = vm.runInNewContext(spec.solution + "\n" + name);
    const starter = vm.runInNewContext(spec.starter + "\n" + name);
    let failures = 0;
    for (const { input, expected } of spec.cases) {
      const copy = [...input];
      assert.equal(JSON.stringify(solution(copy)), JSON.stringify(expected));
      assert.deepEqual(copy, input);
      if (JSON.stringify(starter([...input])) !== JSON.stringify(expected)) failures++;
    }
    assert.ok(failures > 0);
  }
});

test("iframe worker evaluates trusted fixtures for both modes and catches syntax errors", () => {
  const html = readFileSync("public/learning-preview/runner.html", "utf8");
  const source = html.match(/const workerSource = String\.raw`([\s\S]*?)`;/)?.[1];
  assert.ok(source);
  assert.ok(html.includes("connect-src 'none'"));
  assert.ok(html.includes('self.origin === "null"'));
  const runner = (mode, code, cases) => {
    let result;
    const self = {
      postMessage: (value) => {
        result = value;
      },
    };
    vm.runInNewContext(source, { self }, { timeout: 1000 });
    vm.runInNewContext(
      "self.onmessage({data})",
      { self, data: { mode, code, cases } },
      { timeout: 1000 },
    );
    return normalizePreview(result, mode);
  };
  for (const mode of challengeModes) {
    const spec = challengeSpecs[mode];
    assert.equal(allTestsPassed(runner(mode, spec.solution, spec.cases), mode), true);
    assert.equal(allTestsPassed(runner(mode, spec.starter, spec.cases), mode), false);
  }
  assert.equal(runner("lesson", "console.log(42);", []).logs[0], "42");
  assert.ok(runner("lesson", "const =", []).error);
});
