import assert from "node:assert/strict";
import { test } from "node:test";
import { httpVersions, transferTimeline } from "../src/lib/http-transfer-model.ts";

test("all versions eventually deliver both resources", () => {
  for (const version of httpVersions) {
    for (const loss of [false, true]) {
      const timeline = transferTimeline(version, loss);
      assert.equal(timeline[0].imageReceived, 0);
      assert.equal(timeline[0].styleReceived, 0);
      assert.equal(timeline.at(-1).imageReceived, 3);
      assert.equal(timeline.at(-1).styleReceived, 2);
    }
  }
});

test("HTTP/1.x sequential examples wait for the image", () => {
  for (const version of ["HTTP/1.0", "HTTP/1.1"]) {
    const timeline = transferTimeline(version, true);
    assert.ok(timeline.slice(0, 6).every((step) => step.styleReceived === 0));
    assert.equal(timeline[6].styleReceived, 1);
  }
});

test("loss pauses delivery on HTTP/2 while HTTP/3 can finish the other stream", () => {
  const tcp = transferTimeline("HTTP/2", true);
  const quic = transferTimeline("HTTP/3", true);
  for (const tick of [2, 3]) {
    assert.equal(tcp[tick].imageReceived, 1);
    assert.equal(tcp[tick].styleReceived, 1);
    assert.equal(tcp[tick].styleBlocked, true);
    assert.equal(quic[tick].imageReceived, 1);
    assert.equal(quic[tick].styleReceived, 2);
    assert.equal(quic[tick].styleBlocked, false);
  }
});
