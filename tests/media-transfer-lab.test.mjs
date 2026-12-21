import assert from "node:assert/strict";
import { test } from "node:test";
import {
  advance,
  progress,
  retryChunk,
  selectMedia,
  validateFile,
} from "../src/lib/media-transfer-lab.ts";
test("progress advances only while uploading and caps at completion", () => {
  const idle = { uploaded: 0, total: 100, state: "idle" };
  assert.deepEqual(advance(idle, 25), idle);
  const done = advance({ ...idle, state: "uploading" }, 150);
  assert.equal(progress(done), 100);
  assert.equal(done.state, "complete");
});
test("invalid file types and sizes are rejected", () => {
  assert.match(validateFile({ name: "x", size: 11, type: "image/png" }, 10), /size/);
  assert.match(
    validateFile({ name: "x", size: 5, type: "application/x-msdownload" }, 10),
    /Unsupported/,
  );
  assert.match(validateFile({ name: "x", size: 5, type: "image/png" }, 10), /precheck passed/);
});
test("chunk retries use stable identity", () => {
  assert.match(retryChunk([0], 0, 4), /already accepted/);
  assert.match(retryChunk([0], 1, 4), /missing chunk/);
  assert.match(retryChunk([], 5, 4), /Invalid/);
});
test("adaptive selection respects headroom", () => {
  assert.equal(selectMedia(0.8, [0.4, 1.2, 2.5, 5]), 0.4);
  assert.equal(selectMedia(3, [0.4, 1.2, 2.5, 5]), 1.2);
  assert.equal(selectMedia(9, [0.4, 1.2, 2.5, 5]), 5);
});
