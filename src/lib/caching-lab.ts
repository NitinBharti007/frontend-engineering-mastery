export type HttpPolicy = "freshness" | "validate" | "no-store";

type StoredProduct = { revision: number; validatedAt: number };

export type HttpCacheState = {
  clock: number;
  revision: number;
  cached: StoredProduct | null;
  displayed: number | null;
  requests: number;
  bodies: number;
  outcome: string;
  sentTag: string | null;
};

export function initialHttpCache(): HttpCacheState {
  return {
    clock: 0,
    revision: 1,
    cached: null,
    displayed: null,
    requests: 0,
    bodies: 0,
    outcome: "Ready to load",
    sentTag: null,
  };
}

export function productPrice(revision: number) {
  return revision === 1 ? 1299 : 1499;
}

export function advanceCacheClock(state: HttpCacheState, seconds: number): HttpCacheState {
  return { ...state, clock: state.clock + seconds };
}

/** An isolated, simplified private HTTP cache with a zero-delay origin and one resource. */
export function readHttpProduct(state: HttpCacheState, policy: HttpPolicy): HttpCacheState {
  const cached = policy === "no-store" ? null : state.cached;
  if (policy === "freshness" && cached && state.clock - cached.validatedAt < 30) {
    return {
      ...state,
      displayed: cached.revision,
      outcome: "Fresh cache hit",
      sentTag: null,
    };
  }

  const sentTag = cached ? '"product-v' + cached.revision + '"' : null;
  const unchanged = cached?.revision === state.revision;
  return {
    ...state,
    cached:
      policy === "no-store" ? null : { revision: state.revision, validatedAt: state.clock },
    displayed: state.revision,
    requests: state.requests + 1,
    bodies: state.bodies + (unchanged ? 0 : 1),
    outcome: unchanged ? "304 Not Modified" : "200 OK",
    sentTag,
  };
}

export type RefreshOutcome = "success" | "failure";

export function staleRefresh(outcome: RefreshOutcome, step: number) {
  if (step === 0) {
    return { time: 0, origin: 1, visible: null, status: "Not loaded", reads: 0 };
  }
  if (step === 1) {
    return { time: 0, origin: 1, visible: 1, status: "Fresh task", reads: 1 };
  }
  if (step === 2) {
    return { time: 20, origin: 2, visible: 1, status: "Stale data · Refreshing", reads: 2 };
  }
  if (step === 3) {
    return outcome === "success"
      ? { time: 21, origin: 2, visible: 2, status: "Fresh task", reads: 2 }
      : { time: 21, origin: 2, visible: 1, status: "Stale data · Refresh failed", reads: 2 };
  }
  return outcome === "success"
    ? { time: 46, origin: 2, visible: 2, status: "Stale data · Refresh needed", reads: 2 }
    : { time: 46, origin: 2, visible: null, status: "Expired · Reload required", reads: 2 };
}

export type Workspace = "alpha" | "beta";
export type KeyPolicy = "unsafe" | "scoped";

export function workspaceTask(workspace: Workspace) {
  return workspace === "alpha" ? "Design task API" : "Plan beta release";
}

export type WorkspaceCache = {
  entries: Record<string, string>;
  workspace: Workspace | null;
  title: string | null;
  key: string | null;
  hit: boolean;
  reads: number;
};

export function initialWorkspaceCache(): WorkspaceCache {
  return { entries: {}, workspace: null, title: null, key: null, hit: false, reads: 0 };
}

export function readWorkspace(
  state: WorkspaceCache,
  policy: KeyPolicy,
  workspace: Workspace,
): WorkspaceCache {
  const key = policy === "unsafe" ? "tasks/t-1" : workspace + "/tasks/t-1";
  const hit = Object.hasOwn(state.entries, key);
  const title = hit ? state.entries[key] : workspaceTask(workspace);
  return {
    entries: { ...state.entries, [key]: title },
    workspace,
    title,
    key,
    hit,
    reads: state.reads + (hit ? 0 : 1),
  };
}

export type InvalidationPolicy = "detail" | "affected";

const cacheViews = [
  "Task details",
  "To-do column",
  "Done column",
  "Search: Design",
  "Members",
] as const;

export function invalidationSnapshot(policy: InvalidationPolicy, step: number) {
  const affected = policy === "detail" ? [0] : [0, 1, 2, 3];
  const before = [
    "Design task API · todo · revision 1",
    "Design task API",
    "Review data model",
    "Design task API · todo",
    "Ravi",
  ];
  const after = [
    "Design task API · done · revision 2",
    "No tasks",
    "Review data model · Design task API",
    "Design task API · done",
    "Ravi",
  ];
  const rows = cacheViews.map((label, index) => {
    const selected = affected.includes(index);
    return {
      label,
      value: step >= 3 && selected ? after[index] : before[index],
      invalidated: step === 2 && selected,
      outdated: step > 0 && index < 4 && !(step >= 3 && selected),
    };
  });
  return {
    origin: step > 0 ? "done · revision 2" : "todo · revision 1",
    rows,
    refreshes: step >= 3 ? affected.length : 0,
    staleCount: rows.filter((row) => row.outdated).length,
  };
}

export type TaskKey = "A" | "B" | "C";

export type LruState = {
  entries: TaskKey[];
  hits: number;
  misses: number;
  evicted: TaskKey | null;
  last: TaskKey | null;
  hit: boolean;
};

export function initialLru(): LruState {
  return { entries: [], hits: 0, misses: 0, evicted: null, last: null, hit: false };
}

/** Least recently used first. Touching a hit makes it most recently used. */
export function accessLru(state: LruState, key: TaskKey): LruState {
  const hit = state.entries.includes(key);
  const entries = [...state.entries.filter((entry) => entry !== key), key];
  const evicted = entries.length > 2 ? entries.shift()! : null;
  return {
    entries,
    hits: state.hits + (hit ? 1 : 0),
    misses: state.misses + (hit ? 0 : 1),
    evicted,
    last: key,
    hit,
  };
}
