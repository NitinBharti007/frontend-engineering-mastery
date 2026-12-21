import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyEvent,
  capacity,
  initialBoard,
  presence,
  reconnect,
  retryDelay,
  transports,
} from "../src/lib/realtime-lab.ts";
test("four transports have distinct mechanisms", () => {
  assert.equal(Object.keys(transports).length, 4);
  assert.match(transports.sse[1], /EventSource/);
});
test("ordered event advances once and replay is ignored", () => {
  const first = applyEvent(initialBoard, { id: "e5", version: 5, status: "doing" });
  assert.equal(first.board.version, 5);
  assert.equal(
    applyEvent(first.board, { id: "e5", version: 5, status: "doing" }).board,
    first.board,
  );
});
test("gap and old event do not regress state", () => {
  assert.equal(
    applyEvent(initialBoard, { id: "e7", version: 7, status: "done" }).board,
    initialBoard,
  );
  assert.equal(
    applyEvent(initialBoard, { id: "e3", version: 3, status: "todo" }).board,
    initialBoard,
  );
});
test("retries cap at eight seconds", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(retryDelay), [500, 1000, 2000, 4000, 8000, 8000]);
});
test("expired session requires reauthentication", () => {
  assert.match(reconnect(false, true), /reauthenticate/);
  assert.match(reconnect(true, false), /snapshot/);
});
test("bounded queue reports overflow", () => {
  assert.deepEqual(capacity(12, true), { queued: 8, overflow: 4 });
  assert.deepEqual(capacity(12, false), { queued: 12, overflow: 0 });
});
test("presence is uncertain after timeout", () => {
  assert.match(presence(40, 0), /Possibly/);
  assert.match(presence(40, 30), /Recently/);
});
