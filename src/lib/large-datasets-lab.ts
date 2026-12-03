/** Bounded deterministic fixtures used by the large datasets workshops. */
export type Task = { id: number; title: string; created: number; open: boolean };
export type Query = "all" | "open" | "done";
export const tasks: readonly Task[] = [
  { id: 6, title: "Review API", created: 60, open: true },
  { id: 8, title: "Design search", created: 80, open: true },
  { id: 7, title: "Write docs", created: 80, open: false },
  { id: 5, title: "Fix layout", created: 50, open: false },
  { id: 4, title: "Test login", created: 40, open: true },
  { id: 3, title: "Check release", created: 30, open: false },
  { id: 2, title: "Review cache", created: 20, open: true },
  { id: 1, title: "Plan board", created: 10, open: false },
];

export function queryTasks(
  rows: readonly Task[],
  query: Query,
  order: "newest" | "oldest" = "newest",
) {
  const direction = order === "newest" ? -1 : 1;
  return rows
    .filter((row) => query === "all" || row.open === (query === "open"))
    .sort((a, b) => direction * (a.created - b.created || a.id - b.id));
}

export function filterPlan(query: Query, mode: "client" | "server") {
  const matches = queryTasks(tasks, query);
  const page = matches.slice(0, 3);
  return {
    sourceCount: tasks.length,
    matches: matches.length,
    transferred: mode === "client" ? tasks.length : page.length,
    rows: page,
  };
}

export type Cursor = Pick<Task, "created" | "id">;
export function cursorPage(rows: readonly Task[], after: Cursor | null, size: number) {
  return queryTasks(rows, "all")
    .filter(
      (row) =>
        !after ||
        row.created < after.created ||
        (row.created === after.created && row.id < after.id),
    )
    .slice(0, size);
}

export function paginationPlan(
  change: "insert" | "delete" | "unchanged",
  mode: "offset" | "cursor",
) {
  const first = cursorPage(tasks, null, 3);
  const updated =
    change === "insert"
      ? [...tasks, { id: 9, title: "New task", created: 90, open: true }]
      : change === "delete"
        ? tasks.filter((row) => row.id !== 8)
        : tasks;
  const second =
    mode === "offset"
      ? queryTasks(updated, "all").slice(3, 6)
      : cursorPage(updated, first[first.length - 1], 3);
  const combined = [...first, ...second].map((row) => row.id);
  return {
    first,
    second,
    combined,
    duplicates: combined.filter((id, index) => combined.indexOf(id) !== index),
    missingExpected: [5, 4, 3].filter((id) => !combined.includes(id)),
    updatedCount: updated.length,
  };
}

export type FeedQuery = "all" | "open";
type Request = { id: number; generation: number; page: number; query: FeedQuery };
export type Feed = {
  query: FeedQuery;
  generation: number;
  requestId: number;
  rows: number[];
  page: number;
  pending: Request | null;
  old: Request | null;
  exhausted: boolean;
  failed: boolean;
  message: string;
};
export type FeedAction = "load" | "resolve" | "fail" | "switch" | "old" | "reset";
export const createFeed = (): Feed => ({
  query: "all",
  generation: 0,
  requestId: 0,
  rows: [],
  page: 0,
  pending: null,
  old: null,
  exhausted: false,
  failed: false,
  message: "Ready to load first page",
});
const feedPages: Record<FeedQuery, number[][]> = {
  all: [
    [8, 7, 6],
    [6, 5, 4],
    [3, 2, 1],
  ],
  open: [
    [8, 6, 4],
    [4, 2],
  ],
};
function receive(state: Feed, request: Request): Feed {
  if (
    request.generation !== state.generation ||
    request.id !== state.pending?.id ||
    request.page !== state.page ||
    request.query !== state.query
  ) {
    return { ...state, message: "Ignored stale or duplicate response" };
  }
  const pages = feedPages[state.query];
  const incoming = pages[request.page] ?? [];
  const rows = [...new Set([...state.rows, ...incoming])];
  const page = state.page + 1;
  return {
    ...state,
    rows,
    page,
    pending: null,
    exhausted: page >= pages.length,
    failed: false,
    message: "Accepted page · " + rows.length + " unique tasks",
  };
}
export function feedReducer(state: Feed, action: FeedAction): Feed {
  switch (action) {
    case "reset":
      return createFeed();
    case "switch":
      return {
        ...createFeed(),
        query: state.query === "all" ? "open" : "all",
        generation: state.generation + 1,
        requestId: state.requestId,
        old: state.pending ?? state.old,
        message: "Query changed · previous rows and cursor cleared",
      };
    case "load": {
      if (state.pending) return { ...state, message: "Duplicate load prevented" };
      if (state.exhausted) return { ...state, message: "End of results · no request sent" };
      const request = {
        id: state.requestId + 1,
        generation: state.generation,
        page: state.page,
        query: state.query,
      };
      return {
        ...state,
        requestId: request.id,
        pending: request,
        failed: false,
        message: "Request " + request.id + " pending",
      };
    }
    case "resolve":
      return state.pending
        ? receive(state, state.pending)
        : { ...state, message: "No pending response" };
    case "fail":
      return state.pending
        ? {
            ...state,
            pending: null,
            failed: true,
            message: "Request failed · cursor unchanged; retry is safe",
          }
        : { ...state, message: "No pending request to fail" };
    case "old":
      return state.old
        ? receive(state, state.old)
        : { ...state, message: "No saved old request · switch query while pending" };
  }
}

export type ListMode = "all" | "window" | "large" | "page";
export const rowHeight = 40;
export const viewportHeight = 240;
export function fixedWindow(
  total: number,
  scrollTop: number,
  overscan: number,
  height = rowHeight,
  viewport = viewportHeight,
) {
  const offset = Math.max(0, Math.min(scrollTop, Math.max(0, total * height - viewport)));
  const visibleStart = Math.min(total, Math.floor(offset / height));
  const visibleEnd = Math.min(total, Math.ceil((offset + viewport) / height));
  return {
    offset,
    visibleStart,
    visibleEnd,
    start: Math.max(0, visibleStart - overscan),
    end: Math.min(total, visibleEnd + overscan),
    totalHeight: total * height,
  };
}

/** Numbered pages do not use the continuous scroll extent of a virtual list. */
export function pageWindow(total: number, requestedPage: number, size = 6) {
  const lastPage = Math.max(0, Math.ceil(total / size) - 1);
  const page = Math.max(0, Math.min(lastPage, Math.floor(requestedPage)));
  const start = page * size;
  return { page, lastPage, start, end: Math.min(total, start + size) };
}

export function offsets(heights: readonly number[]) {
  const result = [0];
  for (const height of heights) result.push(result[result.length - 1] + height);
  return result;
}
export function indexAt(heights: readonly number[], offset: number) {
  if (!heights.length) return -1;
  const starts = offsets(heights);
  let low = 0;
  let high = heights.length;
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (starts[middle] <= offset) low = middle;
    else high = middle;
  }
  return low;
}
export function anchorCorrection(
  before: readonly number[],
  after: readonly number[],
  anchorIndex: number,
  scrollTop: number,
) {
  const delta = offsets(after)[anchorIndex] - offsets(before)[anchorIndex];
  return { delta, correctedScrollTop: scrollTop + delta };
}

export const readings = [4, 6, 5, 30, 8, 8, 7, 9, 2, 3, 12, 3] as const;
export function aggregateSeries(values: readonly number[], bucketSize: number) {
  if (!Number.isInteger(bucketSize) || bucketSize <= 0)
    throw new RangeError("Bucket size must be a positive integer");
  const buckets = [];
  for (let start = 0; start < values.length; start += bucketSize) {
    const samples = values.slice(start, start + bucketSize);
    buckets.push({
      start: start + 1,
      end: start + samples.length,
      count: samples.length,
      min: Math.min(...samples),
      max: Math.max(...samples),
      mean: samples.reduce((sum, value) => sum + value, 0) / samples.length,
    });
  }
  return buckets;
}

export function retentionPlan(policy: "retain" | "bounded", pages: number) {
  const loaded = pages * 50;
  const retained = policy === "retain" ? loaded : Math.min(loaded, 150);
  return {
    loaded,
    retained,
    evicted: loaded - retained,
    firstRetained: retained ? loaded - retained + 1 : 0,
    payloadKiB: retained,
    limit: policy === "bounded" ? 150 : null,
  };
}
