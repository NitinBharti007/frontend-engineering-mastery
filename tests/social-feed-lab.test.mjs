import assert from "node:assert/strict";
import { test } from "node:test";
import {
  POSTS,
  applyLike,
  feedPage,
  feedRequestBudget,
  mergeFeed,
  shouldApplyMutation,
} from "../src/lib/social-feed-lab.ts";
test("cursor pages preserve stable ordering", () => {
  const first = feedPage(POSTS, null, 3);
  assert.deepEqual(
    first.items.map((post) => post.id),
    ["p9", "p8", "p7"],
  );
  const second = feedPage(POSTS, first.nextCursor, 3);
  assert.deepEqual(
    second.items.map((post) => post.id),
    ["p6", "p5", "p4"],
  );
  assert.equal(feedPage(POSTS, "missing").items.length, 0);
  assert.equal(feedPage(POSTS, null, 0).items.length, 0);
});
test("feed merges by stable ID and does not mutate inputs", () => {
  const first = POSTS.slice(0, 2);
  const merged = mergeFeed(first, [POSTS[1], POSTS[2]]);
  assert.deepEqual(
    merged.map((post) => post.id),
    ["p9", "p8", "p7"],
  );
  assert.equal(first.length, 2);
});
test("optimistic likes can roll back and stale mutation acknowledgements are ignored", () => {
  const liked = applyLike(POSTS[0], true);
  assert.equal(applyLike(liked, false).likes, POSTS[0].likes);
  assert.equal(applyLike({ ...POSTS[0], likes: 0 }, false).likes, 0);
  assert.equal(shouldApplyMutation(1, 2), false);
  assert.equal(shouldApplyMutation(2, 2), true);
});
test("capacity estimates scale with usage", () => {
  assert.equal(feedRequestBudget(1000, 4, 6), 10000);
  assert.equal(feedRequestBudget(-1, 4, 6), 0);
});
