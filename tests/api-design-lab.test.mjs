import assert from "node:assert/strict";
import { test } from "node:test";
import {
  compareIntegration,
  comparePayloads,
  handleTaskRequest,
  initialTasks,
  parseTask,
} from "../src/lib/api-design-lab.ts";

const move = {
  method: "POST",
  path: "/tasks/t-1/move",
  role: "editor",
  body: '{"status":"done","expectedRevision":1}',
};

test("reading tasks is deterministic and missing resources return 404", () => {
  const tasks = initialTasks();
  const request = { ...move, method: "GET", path: "/tasks" };
  assert.deepEqual(handleTaskRequest(tasks, request).body, { items: tasks });
  assert.equal(handleTaskRequest(tasks, { ...request, path: "/tasks/t-99" }).status, 404);
  assert.equal(handleTaskRequest(tasks, { ...request, method: "DELETE" }).status, 405);
});

test("an accepted intent changes only its target and rejects stale revisions", () => {
  const before = initialTasks();
  const accepted = handleTaskRequest(before, move);
  assert.equal(accepted.status, 200);
  assert.equal(accepted.tasks[0].status, "done");
  assert.equal(accepted.tasks[0].revision, 2);
  assert.equal(before[0].status, "todo");
  assert.equal(accepted.tasks[1], before[1]);
  const duplicate = handleTaskRequest(accepted.tasks, move);
  assert.equal(duplicate.status, 409);
  assert.deepEqual(duplicate.tasks, accepted.tasks);
});

test("denied and invalid requests cannot modify the board", () => {
  const tasks = initialTasks();
  for (const [change, status] of [
    [{ role: "viewer" }, 403],
    [{ role: "guest" }, 401],
    [{ body: "{" }, 400],
    [{ body: '{"status":"unknown","expectedRevision":1}' }, 400],
    [{ body: '{"status":"done","expectedRevision":"1"}' }, 400],
  ]) {
    const response = handleTaskRequest(tasks, { ...move, ...change });
    assert.equal(response.status, status);
    assert.deepEqual(response.tasks, initialTasks());
  }
});

test("runtime parsing rejects missing and changed fields, but ignores additions", () => {
  const task = initialTasks()[0];
  assert.deepEqual(parseTask({ ...task, extra: true }), task);
  for (const bad of [
    null,
    { ...task, title: "" },
    { ...task, status: "invalid" },
    { ...task, revision: "1" },
    { ...task, revision: 0 },
  ]) {
    assert.throws(() => parseTask(bad), /Invalid task/);
  }
});

test("payload comparisons calculate actual body bytes and equal card data", () => {
  const fit = comparePayloads("fit");
  const over = comparePayloads("over");
  const under = comparePayloads("under");
  assert.equal(fit.requests, 1);
  assert.equal(under.requests, 2);
  assert.ok(over.bytes > fit.bytes);
  assert.deepEqual(over.row, under.row);
  assert.deepEqual(fit.row, under.row);
  for (const result of [fit, over, under]) {
    assert.equal(
      result.bytes,
      result.payloads.reduce((sum, payload) => sum + Buffer.byteLength(payload, "utf8"), 0),
    );
  }
});

test("aggregation changes browser requests without hiding upstream failure", () => {
  const direct = compareIntegration(false, false);
  const bff = compareIntegration(true, true);
  assert.equal(direct.browser.length, 2);
  assert.equal(bff.browser.length, 1);
  assert.equal(bff.upstream.length, 2);
  assert.equal(bff.upstream[1].status, 503);
  assert.equal(bff.partial, true);
  assert.equal(bff.board.tasks.length, 2);
  assert.equal(bff.board.members, null);
});
