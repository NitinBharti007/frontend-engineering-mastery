import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import {
  aggregateSeries,
  anchorCorrection,
  createFeed,
  cursorPage,
  feedReducer,
  filterPlan,
  fixedWindow,
  indexAt,
  offsets,
  pageWindow,
  paginationPlan,
  queryTasks,
  readings,
  retentionPlan,
  tasks,
} from "../src/lib/large-datasets-lab.ts";

const ids = (rows) => rows.map((row) => row.id);

test("filter before paging and use a deterministic unique tie-breaker", () => {
  const original = ids(tasks);
  assert.deepEqual(ids(queryTasks(tasks, "all")), [8, 7, 6, 5, 4, 3, 2, 1]);
  assert.deepEqual(ids(queryTasks([...tasks].reverse(), "all")), [8, 7, 6, 5, 4, 3, 2, 1]);
  assert.deepEqual(ids(queryTasks(tasks, "open", "oldest")), [2, 4, 6, 8]);
  assert.deepEqual(ids(tasks), original);
  const client = filterPlan("open", "client");
  const server = filterPlan("open", "server");
  assert.equal(client.matches, 4);
  assert.equal(client.transferred, 8);
  assert.equal(server.transferred, 3);
  assert.deepEqual(ids(client.rows), [8, 6, 4]);
  assert.deepEqual(server.rows, client.rows);
  assert.deepEqual(ids(filterPlan("done", "server").rows), [7, 5, 3]);
});

test("offset shifts after insertion and deletion; cursor uses the ordered boundary", () => {
  const inserted = paginationPlan("insert", "offset");
  assert.deepEqual(ids(inserted.first), [8, 7, 6]);
  assert.deepEqual(ids(inserted.second), [6, 5, 4]);
  assert.deepEqual(inserted.duplicates, [6]);
  assert.deepEqual(inserted.missingExpected, [3]);
  const deleted = paginationPlan("delete", "offset");
  assert.deepEqual(ids(deleted.second), [4, 3, 2]);
  assert.deepEqual(deleted.missingExpected, [5]);
  for (const change of ["insert", "delete", "unchanged"]) {
    const result = paginationPlan(change, "cursor");
    assert.deepEqual(ids(result.second), [5, 4, 3]);
    assert.deepEqual(result.duplicates, []);
    assert.deepEqual(result.missingExpected, []);
  }
  assert.deepEqual(ids(cursorPage(tasks, { created: 80, id: 8 }, 3)), [7, 6, 5]);
  assert.deepEqual(cursorPage(tasks, { created: 10, id: 1 }, 3), []);
});

test("progressive feed prevents concurrent loads, merges duplicates and preserves continuation on failure", () => {
  let state = createFeed();
  const apply = (action) => {
    state = feedReducer(state, action);
  };
  apply("load");
  const first = state.pending;
  apply("load");
  assert.equal(state.pending, first);
  assert.equal(state.message, "Duplicate load prevented");
  apply("resolve");
  assert.deepEqual(state.rows, [8, 7, 6]);
  apply("load");
  apply("resolve");
  assert.deepEqual(state.rows, [8, 7, 6, 5, 4]);
  apply("load");
  apply("fail");
  assert.equal(state.page, 2);
  assert.deepEqual(state.rows, [8, 7, 6, 5, 4]);
  assert.equal(state.failed, true);
  apply("load");
  assert.equal(state.pending.page, 2);
  apply("resolve");
  assert.deepEqual(state.rows, [8, 7, 6, 5, 4, 3, 2, 1]);
  assert.equal(state.exhausted, true);
  apply("load");
  assert.equal(state.pending, null);
  assert.match(state.message, /End of results/);
});

test("late responses cannot contaminate a newer query or advance its cursor", () => {
  let state = feedReducer(createFeed(), "load");
  const oldId = state.pending.id;
  state = feedReducer(state, "switch");
  assert.equal(state.query, "open");
  assert.equal(state.generation, 1);
  assert.equal(state.page, 0);
  state = feedReducer(state, "load");
  assert.notEqual(state.pending.id, oldId);
  const current = state.pending;
  state = feedReducer(state, "old");
  assert.equal(state.pending, current);
  assert.deepEqual(state.rows, []);
  assert.equal(state.page, 0);
  assert.match(state.message, /Ignored stale/);
  state = feedReducer(state, "resolve");
  assert.deepEqual(state.rows, [8, 6, 4]);
  state = feedReducer(state, "old");
  assert.deepEqual(state.rows, [8, 6, 4]);
  assert.equal(state.page, 1);
});

test("fixed-height window clamps bounds and includes partial rows and overscan", () => {
  assert.deepEqual(fixedWindow(10000, 4000, 2), {
    offset: 4000,
    visibleStart: 100,
    visibleEnd: 106,
    start: 98,
    end: 108,
    totalHeight: 400000,
  });
  assert.equal(fixedWindow(200, 0, 2).end, 8);
  const partial = fixedWindow(200, 41, 0);
  assert.equal(partial.visibleStart, 1);
  assert.equal(partial.visibleEnd, 8);
  const end = fixedWindow(10000, 999999, 2);
  assert.equal(end.offset, 399760);
  assert.equal(end.visibleStart, 9994);
  assert.equal(end.start, 9992);
  assert.equal(end.end, 10000);
  assert.equal(fixedWindow(0, 500, 2).end, 0);
  assert.equal(fixedWindow(3, -10, 2).offset, 0);
});

test("numbered page navigation never repeats rows to fill an incomplete final page", () => {
  assert.deepEqual(pageWindow(10000, 0), { page: 0, lastPage: 1666, start: 0, end: 6 });
  assert.deepEqual(pageWindow(10000, 1665), { page: 1665, lastPage: 1666, start: 9990, end: 9996 });
  assert.deepEqual(pageWindow(10000, 99999), {
    page: 1666,
    lastPage: 1666,
    start: 9996,
    end: 10000,
  });
  assert.deepEqual(pageWindow(0, 2), { page: 0, lastPage: 0, start: 0, end: 0 });
});

test("variable heights determine prefix offsets and the anchor correction", () => {
  assert.deepEqual(offsets([40, 80, 40, 60]), [0, 40, 120, 160, 220]);
  assert.equal(indexAt([40, 80, 40, 60], 119), 1);
  assert.equal(indexAt([40, 80, 40, 60], 120), 2);
  assert.equal(indexAt([], 0), -1);
  const before = Array(8).fill(40);
  const after = [80, ...before.slice(1)];
  const correction = anchorCorrection(before, after, 3, 120);
  assert.deepEqual(correction, { delta: 40, correctedScrollTop: 160 });
  assert.equal(indexAt(after, 120), 2);
  assert.equal(indexAt(after, 160), 3);
});

test("the actual bounded worker script returns the expected count and stable ordering", () => {
  const source = readFileSync("public/learning/dataset-worker.js", "utf8");
  let handler;
  const messages = [];
  runInNewContext(
    source,
    {
      self: {
        addEventListener(name, callback) {
          assert.equal(name, "message");
          handler = callback;
        },
        postMessage(value) {
          messages.push(value);
        },
      },
      performance: { now: () => 10 },
    },
    { timeout: 1000 },
  );
  handler({ data: "unknown" });
  assert.equal(messages.length, 0);
  handler({ data: "run" });
  assert.equal(messages.length, 1);
  assert.equal(messages[0].scanned, 100000);
  assert.equal(messages[0].count, 50000);
  assert.deepEqual(Array.from(messages[0].first), [99994, 99984, 99974]);
  assert.equal(messages[0].elapsed, 0);
});

test("chart aggregation preserves extrema, partial buckets and rejects invalid bucket sizes", () => {
  const buckets = aggregateSeries(readings, 4);
  assert.equal(buckets.length, 3);
  assert.deepEqual(buckets[0], { start: 1, end: 4, count: 4, min: 4, max: 30, mean: 11.25 });
  assert.equal(Math.max(...buckets.map((bucket) => bucket.max)), 30);
  assert.equal(aggregateSeries([1, 2, 3], 2)[1].count, 1);
  assert.deepEqual(aggregateSeries([], 4), []);
  assert.throws(() => aggregateSeries(readings, 0), RangeError);
});

test("retention bounds local records separately from fetched volume", () => {
  assert.equal(retentionPlan("retain", 12).retained, 600);
  assert.deepEqual(retentionPlan("bounded", 12), {
    loaded: 600,
    retained: 150,
    evicted: 450,
    firstRetained: 451,
    payloadKiB: 150,
    limit: 150,
  });
  assert.equal(retentionPlan("bounded", 1).evicted, 0);
});
