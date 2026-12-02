import assert from "node:assert/strict";
import { test } from "node:test";
import {
  attachBehavior,
  componentBoundaryTrace,
  currentRoute,
  directNavigation,
  incrementHydrated,
  initialHydration,
  initialNavigation,
  navigate,
  receiveMarkup,
  regenerationTrace,
  rememberScroll,
  renderingTrace,
  routeLoadingTrace,
  routeTitle,
  streamingTrace,
  traverse,
} from "../src/lib/rendering-lab.ts";
import { counterText } from "../examples/rendering/counter.mjs";
import { renderDocument } from "../examples/rendering/server.mjs";

test("rendering strategies distinguish content and control readiness from snapshot age", () => {
  assert.equal(renderingTrace("csr")[1].status, "HTML shell · Waiting for data");
  assert.equal(renderingTrace("csr")[4].status, "Product interactive");
  assert.equal(renderingTrace("ssr")[2].browser[0], "Keyboard · ₹1499");
  assert.equal(renderingTrace("ssr")[2].browser[1], "Custom control not ready");
  assert.equal(renderingTrace("ssg")[1].browser[0], "Keyboard · ₹1299");
});

test("generated representations retain the old version until successful regeneration", () => {
  assert.match(regenerationTrace("fixed").at(-1).browser[0], /1299/);
  assert.match(regenerationTrace("regenerate").at(-1).browser[0], /1499/);
  assert.equal(regenerationTrace("failure").at(-1).status, "Regeneration failed");
});

test("the modeled control activates only with matching initial data", () => {
  let state = receiveMarkup(initialHydration("matched"));
  assert.equal(incrementHydrated(state).count, 2);
  state = attachBehavior(state);
  assert.equal(state.phase, "interactive");
  assert.equal(incrementHydrated(state).count, 3);
  const mismatch = attachBehavior(receiveMarkup(initialHydration("mismatch")));
  assert.equal(mismatch.phase, "mismatch");
  assert.equal(incrementHydrated(mismatch).count, 2);
});

test("streaming exposes independent tasks and preserves them through member failure", () => {
  assert.equal(streamingTrace("blocking")[2].status, "Waiting for document");
  assert.equal(streamingTrace("stream")[2].status, "Tasks visible · Members pending");
  const failed = streamingTrace("error");
  assert.equal(failed[3].status, "Tasks retained · Members failed");
  assert.match(failed[3].browser[1], /Design task API/);
  assert.equal(failed[4].status, "Members recovered");
});

test("component boundary examples distinguish initial feature code and deferred activation", () => {
  assert.match(componentBoundaryTrace("all-client")[1].browser[0], /72 KiB/);
  assert.match(componentBoundaryTrace("split")[1].browser[0], /24 KiB/);
  assert.match(componentBoundaryTrace("islands")[1].browser[0], /12 KiB/);
  assert.match(componentBoundaryTrace("islands")[2].browser[2], /deferred/);
});

test("navigation records positions per entry and supports push, replace, traversal and direct entry", () => {
  let state = rememberScroll(initialNavigation(), 480);
  state = navigate(state, "/tasks/t-1");
  assert.equal(state.scroll, 0);
  assert.equal(state.entries.length, 2);
  state = traverse(state, -1);
  assert.equal(state.scroll, 480);
  assert.equal(currentRoute(state), "/tasks?status=todo");
  state = traverse(state, 1);
  assert.equal(routeTitle(currentRoute(state)), "Design task API");
  state = traverse(state, -1);
  state = navigate(state, "/tasks?status=done");
  assert.equal(state.entries.length, 2);
  assert.equal(traverse(state, 1), state);
  state = navigate(state, "/tasks?status=todo", true);
  assert.equal(state.entries.length, 2);
  state = directNavigation(state, "/tasks/t-1");
  assert.equal(state.entries.length, 1);
  assert.equal(routeTitle(currentRoute(state)), "Design task API");
  const noRestore = traverse(
    navigate(rememberScroll(initialNavigation(false), 480), "/tasks/t-1"),
    -1,
  );
  assert.equal(noRestore.scroll, 0);
  assert.equal(routeTitle("/unknown"), "Not found");
});

test("split routes reduce initial feature code and isolate a recoverable chunk failure", () => {
  assert.match(routeLoadingTrace("eager")[0].browser[1], /90 KiB/);
  assert.match(routeLoadingTrace("split")[0].browser[1], /48 KiB/);
  assert.match(routeLoadingTrace("split")[2].browser[1], /90 KiB/);
  assert.equal(routeLoadingTrace("failure")[2].status, "Route boundary caught failure");
  assert.equal(routeLoadingTrace("failure")[3].status, "Route recovered");
});

test("standalone server HTML contains readable text and a disabled pre-activation control", () => {
  const html = renderDocument(2);
  assert.match(html, /data-initial-count="2"/);
  assert.match(html, /<p id="counter-value">Tasks completed: 2<\/p>/);
  assert.match(html, /id="complete" type="button" disabled/);
  assert.match(renderDocument(2, 3), /data-initial-count="3"/);
  assert.equal(counterText(2), "Tasks completed: 2");
  assert.throws(() => renderDocument("<script>"), RangeError);
});
