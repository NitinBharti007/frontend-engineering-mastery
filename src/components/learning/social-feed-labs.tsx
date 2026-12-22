"use client";

import { useState, type ReactNode } from "react";
import { StoryBeat } from "./learning-story";
import { POSTS, applyLike, feedPage, feedRequestBudget, mergeFeed } from "@/lib/social-feed-lab";
import type { FeedPost } from "@/lib/social-feed-lab";

const button = "fem-action core-smallbtn";
function Workshop({
  title,
  guide,
  children,
}: {
  title: string;
  guide: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={title}>
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Social feed design</span>
        <strong>{title}</strong>
        <p>{guide}</p>
      </div>
      <StoryBeat
        person="asha"
        pose="think"
        quote="I want a smooth feed, even when posts arrive while I am reading."
      />
      {children}
      <p>Deterministic local simulation. No network calls or personal data.</p>
    </section>
  );
}
function Outcome({ children }: { children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      {children}
    </div>
  );
}
function FeedCards({ posts }: { posts: readonly FeedPost[] }) {
  return (
    <ul aria-label="TaskSpace posts" className="grid gap-3">
      {posts.map((post) => (
        <li key={post.id} className="core-panel p-3">
          <strong>{post.author}</strong>
          <p>{post.text}</p>
          <small>
            {post.likes} likes · {post.id}
          </small>
        </li>
      ))}
    </ul>
  );
}
export function FeedPaginationLab() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  function load() {
    const page = feedPage(POSTS, cursor);
    setPosts((previous) => mergeFeed(previous, page.items));
    setCursor(page.nextCursor);
    setFinished(page.nextCursor === null);
  }
  return (
    <Workshop
      title="Cursor pagination in a real feed"
      guide="Load a page, then another. Notice that already rendered posts remain in place and duplicate IDs are removed."
    >
      <div className="story-choice-grid">
        <button type="button" className={button} onClick={load} disabled={finished}>
          Load next page
        </button>
        <button
          type="button"
          className={button}
          onClick={() => {
            setPosts([]);
            setCursor(null);
            setFinished(false);
          }}
        >
          Reset feed
        </button>
      </div>
      <FeedCards posts={posts} />
      <Outcome>
        {posts.length} unique posts loaded.{" "}
        {finished ? "End of feed." : "More pages are available."}
      </Outcome>
      <p>
        Why: a cursor identifies the next slice even if new posts are inserted. A real API should
        use a stable opaque cursor and deterministic ordering, and reset pagination when filters
        change.
      </p>
    </Workshop>
  );
}
export function FeedEngagementLab() {
  const [post, setPost] = useState(POSTS[0]);
  const [liked, setLiked] = useState(false);
  const [pending, setPending] = useState(false);
  return (
    <Workshop
      title="Optimistic like and rollback"
      guide="Like the post immediately. Then simulate server success or failure to see what should be committed or rolled back."
    >
      <FeedCards posts={[post]} />
      <div className="story-choice-grid">
        <button
          type="button"
          className={button}
          disabled={pending}
          onClick={() => {
            setPost((p) => applyLike(p, !liked));
            setLiked((v) => !v);
            setPending(true);
          }}
        >
          {liked ? "Unlike" : "Like"} instantly
        </button>
        <button
          type="button"
          className={button}
          disabled={!pending}
          onClick={() => setPending(false)}
        >
          Server confirms
        </button>
        <button
          type="button"
          className={button}
          disabled={!pending}
          onClick={() => {
            setPost((p) => applyLike(p, liked ? false : true));
            setLiked((v) => !v);
            setPending(false);
          }}
        >
          Server rejects · rollback
        </button>
      </div>
      <Outcome>
        {pending ? "Optimistic update pending confirmation." : "No request pending."} Likes:{" "}
        {post.likes}.
      </Outcome>
      <p>
        Why: reversible engagement can be optimistic. Deduplicate mutations and reconcile server
        counts. Payment or destructive actions need a different confirmation policy.
      </p>
    </Workshop>
  );
}
export function FeedRealtimeLab() {
  const [items, setItems] = useState<FeedPost[]>(POSTS.slice(0, 3));
  const [waiting, setWaiting] = useState<FeedPost[]>([]);
  function receive() {
    const post = {
      id: "new-" + (waiting.length + items.length),
      author: "Mina",
      text: "A new post arrived while you were reading.",
      likes: 0,
    };
    setWaiting((current) => [...current, post]);
  }
  return (
    <Workshop
      title="New posts without scroll jumps"
      guide="Simulate a real-time event. Queue it first; insert only when the reader chooses to view new posts."
    >
      <div className="story-choice-grid">
        <button type="button" className={button} onClick={receive}>
          Receive new post
        </button>
        <button
          type="button"
          className={button}
          disabled={!waiting.length}
          onClick={() => {
            setItems((current) => mergeFeed(waiting.slice().reverse(), current));
            setWaiting([]);
          }}
        >
          Show {waiting.length} new posts
        </button>
      </div>
      <Outcome>
        {waiting.length
          ? waiting.length + " posts waiting above your reading position."
          : "You are viewing the current feed."}
      </Outcome>
      <FeedCards posts={items} />
      <p>
        Why: automatically prepending posts can move the reader unexpectedly. A visible new-posts
        affordance preserves reading context; real implementations should also preserve scroll
        anchoring and focus.
      </p>
    </Workshop>
  );
}
export function FeedCapacityLab() {
  const [users, setUsers] = useState(1000);
  const [refreshes, setRefreshes] = useState(4);
  const [pages, setPages] = useState(6);
  const requests = feedRequestBudget(users, refreshes, pages);
  return (
    <Workshop
      title="Estimate feed request pressure"
      guide="Change audience and reading patterns. Calculate request volume before designing caching and rate limits."
    >
      <label htmlFor="feed-users">Daily active users: {users}</label>
      <input
        id="feed-users"
        type="range"
        min="100"
        max="10000"
        step="100"
        value={users}
        onChange={(event) => setUsers(Number(event.target.value))}
      />
      <label htmlFor="feed-refreshes">Refreshes per user: {refreshes}</label>
      <input
        id="feed-refreshes"
        type="range"
        min="0"
        max="20"
        value={refreshes}
        onChange={(event) => setRefreshes(Number(event.target.value))}
      />
      <label htmlFor="feed-pages">Page loads per user: {pages}</label>
      <input
        id="feed-pages"
        type="range"
        min="0"
        max="30"
        value={pages}
        onChange={(event) => setPages(Number(event.target.value))}
      />
      <Outcome>
        {requests.toLocaleString("en-IN")} feed requests/day · {(requests / 86400).toFixed(2)}{" "}
        average requests/second.
      </Outcome>
      <p>
        Why: average load hides peaks. Design for measured bursts, cache policy, media bandwidth and
        p95 latency, not just this daily average.
      </p>
    </Workshop>
  );
}
