import assert from "node:assert/strict";
import { test } from "node:test";
import {
  acceptAcknowledgement,
  acceptOrder,
  acknowledgementTrace,
  conflictTrace,
  idempotencyTrace,
  mergeCreatedTask,
  projectTask,
  readYourWritesTrace,
  rollbackTrace,
  saveTrace,
  temporaryTaskTrace,
} from "../src/lib/mutation-lab.ts";

test("pending feedback distinguishes optimism, rejection and uncertain completion", () => {
  assert.match(saveTrace("optimistic")[1].browser[0], /done \(tentative\)/);
  assert.match(saveTrace("pessimistic")[1].browser[0], /todo/);
  assert.equal(saveTrace("reject")[2].status, "Rejected · Rolled back");
  assert.equal(saveTrace("unknown")[2].status, "Outcome unknown");
  assert.match(saveTrace("unknown")[2].server[0], /revision 2/);
  assert.equal(saveTrace("unknown")[3].status, "Confirmed state restored");
});

test("projection preserves confirmed independent changes after removing failed work", () => {
  const confirmed = { title: "Design task API", status: "done", revision: 2 };
  const pending = [{ id: "A", changes: { title: "Design task API v2" } }];
  assert.deepEqual(projectTask(confirmed, pending), { ...confirmed, title: "Design task API v2" });
  assert.deepEqual(projectTask(confirmed, []), confirmed);
  assert.equal(rollbackTrace("unsafe").at(-1).browser[0], "Design task API · todo");
  assert.equal(rollbackTrace("safe").at(-1).browser[0], "Design task API · done");
});

test("older acknowledgement cannot replace newer explicitly covered operations", () => {
  const newer = { status: "done", revision: 3, covered: ["A", "B"] };
  const older = { status: "in-progress", revision: 2, covered: ["A"] };
  assert.deepEqual(acceptAcknowledgement(newer, older, "safe"), newer);
  assert.deepEqual(acceptAcknowledgement(newer, older, "unsafe"), older);
  assert.match(acknowledgementTrace("safe").at(-1).browser[0], /done · revision 3/);
});

test("creation event and acknowledgement reconcile one stable row", () => {
  const temporary = { key: "local", id: "temp-7", operation: "create-7", title: "New task" };
  const saved = { ...temporary, key: "server", id: "t-42" };
  let rows = mergeCreatedTask([temporary], saved, "safe", false);
  rows = mergeCreatedTask(rows, saved, "safe", true);
  rows = mergeCreatedTask(rows, saved, "safe", false);
  assert.deepEqual(rows, [{ ...saved, key: "local" }]);
  assert.equal(temporaryTaskTrace("safe").at(-1).browser.length, 1);
  assert.equal(temporaryTaskTrace("unsafe").at(-1).browser.length, 3);
});

test("replay-safe order keys distinguish equivalent retry, changed payload and new intent", () => {
  const first = acceptOrder([], "safe", "lunch-1", 1);
  const replay = acceptOrder(first.orders, "safe", "lunch-1", 1);
  assert.equal(replay.receipt, first.receipt);
  assert.equal(replay.orders.length, 1);
  const mismatch = acceptOrder(replay.orders, "safe", "lunch-1", 2);
  assert.equal(mismatch.receipt, null);
  assert.equal(mismatch.orders.length, 1);
  assert.equal(acceptOrder(mismatch.orders, "safe", "lunch-2", 1).orders.length, 2);
  assert.equal(idempotencyTrace("unsafe").at(-1).server.length, 4);
  assert.equal(idempotencyTrace("safe").at(-1).server.length, 2);
});

test("version precondition preserves the remote edit and the local draft until review", () => {
  const guarded = conflictTrace("safe");
  assert.equal(guarded[2].status, "412 · Conflict detected");
  assert.match(guarded[2].browser[0], /Document task API/);
  assert.match(guarded[2].server[0], /Review task API · revision 2/);
  assert.equal(guarded[3].status, "Reviewed change saved");
  assert.equal(conflictTrace("unsafe")[3].status, "Lost update");
});

test("a stale replica read cannot regress a retained confirmed revision", () => {
  assert.match(readYourWritesTrace("unsafe")[2].browser[0], /todo · revision 1/);
  assert.match(readYourWritesTrace("safe")[2].browser[0], /done · revision 2/);
  assert.equal(readYourWritesTrace("safe").at(-1).status, "Copies converged");
});
