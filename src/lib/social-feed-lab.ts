export type FeedPost = { id: string; author: string; text: string; likes: number; media?: string };
export type FeedPage = { items: FeedPost[]; nextCursor: string | null };
export const POSTS: FeedPost[] = [
  { id: "p9", author: "Asha", text: "Shipped the accessible task board!", likes: 12 },
  {
    id: "p8",
    author: "Ravi",
    text: "Our feed now supports cursor pagination.",
    likes: 8,
    media: "diagram",
  },
  { id: "p7", author: "Mina", text: "Reduced image layout shift with aspect ratios.", likes: 16 },
  { id: "p6", author: "Asha", text: "Testing keyboard focus after new posts.", likes: 5 },
  { id: "p5", author: "Ravi", text: "Optimistic likes need rollback on failure.", likes: 10 },
  { id: "p4", author: "Mina", text: "Caching feed pages by user and filter.", likes: 3 },
  { id: "p3", author: "Asha", text: "A stale cursor should not erase earlier items.", likes: 9 },
];
export function feedPage(posts: readonly FeedPost[], cursor: string | null, size = 3): FeedPage {
  if (!Number.isInteger(size) || size < 1) return { items: [], nextCursor: null };
  const start = cursor === null ? 0 : posts.findIndex((post) => post.id === cursor) + 1;
  if (cursor !== null && start === 0) return { items: [], nextCursor: null };
  const items = posts.slice(start, start + size);
  return {
    items,
    nextCursor: start + size < posts.length ? (items[items.length - 1]?.id ?? null) : null,
  };
}
export function mergeFeed(
  previous: readonly FeedPost[],
  incoming: readonly FeedPost[],
): FeedPost[] {
  const seen = new Set<string>();
  return [...previous, ...incoming].filter((post) => {
    if (seen.has(post.id)) return false;
    seen.add(post.id);
    return true;
  });
}
export function applyLike(post: FeedPost, liked: boolean): FeedPost {
  return { ...post, likes: Math.max(0, post.likes + (liked ? 1 : -1)) };
}
export function shouldApplyMutation(responseId: number, currentId: number): boolean {
  return responseId === currentId;
}
export function feedRequestBudget(users: number, refreshes: number, pageRequests: number): number {
  return Math.max(0, users) * Math.max(0, refreshes + pageRequests);
}
