/** Deterministic teaching fixtures, not measured network or browser timings. */
export type RenderFrame = {
  label: string;
  producer: string[];
  browser: string[];
  status: string;
  detail: string;
  mood: "think" | "tap" | "wait" | "happy" | "worried" | "explain";
  transfer?: string;
};

export type RenderMode = "csr" | "ssr" | "ssg";

const schedules = {
  csr: { html: 1, content: 4, interactive: 4, price: 1499 },
  ssr: { html: 2, content: 2, interactive: 4, price: 1499 },
  ssg: { html: 1, content: 1, interactive: 4, price: 1299 },
} as const;

export function renderingTrace(mode: RenderMode): RenderFrame[] {
  const schedule = schedules[mode];
  return Array.from({ length: 5 }, (_, tick) => {
    const content = tick >= schedule.content;
    const interactive = tick >= schedule.interactive;
    const html = tick >= schedule.html;
    const details = [
      "Asha opens the keyboard page. The build snapshot was made before the price changed.",
      mode === "csr"
        ? "An HTML shell arrives. The browser still needs the application code and product data."
        : mode === "ssr"
          ? "The server obtains the current product before sending this non-streamed response."
          : "The static file already exists. It can be served without generating the document now.",
      mode === "csr"
        ? "The browser loads the application entry point and starts the data read."
        : "The browser can parse the delivered product HTML and display the price.",
      mode === "csr"
        ? "The product data is in flight. This example has no cached data."
        : "The product is visible, but the custom purchase control is not ready yet.",
      mode === "ssg"
        ? "The control becomes interactive. The displayed build snapshot is still old; validate price at checkout."
        : "The product is visible and its interactive control is ready.",
    ];
    return {
      label: "Tick " + tick,
      producer: [
        "Current origin price: ₹1499",
        mode === "ssg"
          ? "Build snapshot: ₹1299"
          : mode === "ssr"
            ? html
              ? "Request-rendered HTML sent"
              : "Preparing request HTML"
            : "Static shell + product data endpoint",
      ],
      browser: [
        content ? "Keyboard · ₹" + schedule.price : html ? "Loading product" : "Waiting for HTML",
        interactive ? "Custom control ready" : "Custom control not ready",
      ],
      status: interactive
        ? "Product interactive"
        : content
          ? "Product visible · Waiting for code"
          : html
            ? "HTML shell · Waiting for data"
            : "Waiting for response",
      detail: details[tick],
      mood: interactive ? "happy" : content ? "explain" : tick === 0 ? "tap" : "wait",
      ...(tick === schedule.html
        ? { transfer: mode === "csr" ? "HTML shell" : "HTML with product content" }
        : {}),
      ...(mode === "csr" && tick === schedule.content
        ? { transfer: "Product JSON arrives; browser creates the content" }
        : {}),
    };
  });
}

export type RegenerationMode = "fixed" | "regenerate" | "failure";

export function regenerationTrace(mode: RegenerationMode): RenderFrame[] {
  const updated = mode === "regenerate";
  const failed = mode === "failure";
  return [
    {
      label: "Build",
      producer: ["Saved page: revision 1 · ₹1299", "Origin: revision 1 · ₹1299"],
      browser: ["Visitor 1 sees ₹1299"],
      status: "Generated ahead of requests",
      detail: "A generated document exists before a visitor asks for it.",
      mood: "think",
    },
    {
      label: "Origin changes",
      producer: ["Saved page: revision 1 · ₹1299", "Origin: revision 2 · ₹1499"],
      browser: ["Visitor 2 sees ₹1299"],
      status: "Generated snapshot is older",
      detail:
        "Changing the product record does not automatically replace every previously generated document.",
      mood: "wait",
    },
    {
      label: "Revalidate",
      producer: [
        "Saved page: revision 1 · ₹1299",
        mode === "fixed" ? "No automatic regeneration" : "Generating revision 2 in the background",
      ],
      browser: ["Visitor 3 sees the eligible older snapshot"],
      status: mode === "fixed" ? "Waiting for a new build" : "Regeneration pending",
      detail:
        "Our example policy allows an older page during regeneration. Other systems can block or use another policy.",
      mood: "wait",
    },
    {
      label: "Outcome",
      producer: [
        updated ? "Saved page: revision 2 · ₹1499" : "Saved page: revision 1 · ₹1299",
        failed
          ? "Regeneration failed; old eligible page retained"
          : updated
            ? "New page published"
            : "No new build",
      ],
      browser: ["Next visitor sees ₹" + (updated ? "1499" : "1299")],
      status: updated
        ? "New snapshot available"
        : failed
          ? "Regeneration failed"
          : "Old snapshot retained",
      detail: updated
        ? "Later eligible requests obtain the new generated document."
        : failed
          ? "This policy retains the previous successful version on failure, within its allowed age."
          : "Static generation alone does not schedule a new version.",
      mood: updated ? "happy" : failed ? "worried" : "explain",
    },
  ];
}

export type HydrationMode = "matched" | "mismatch";

export type HydrationState = {
  mode: HydrationMode;
  phase: "empty" | "html" | "interactive" | "mismatch";
  count: number;
};

export function initialHydration(mode: HydrationMode = "matched"): HydrationState {
  return { mode, phase: "empty", count: 2 };
}

export function receiveMarkup(state: HydrationState): HydrationState {
  return state.phase === "empty" ? { ...state, phase: "html" } : state;
}

export function attachBehavior(state: HydrationState): HydrationState {
  if (state.phase !== "html") return state;
  return { ...state, phase: state.mode === "matched" ? "interactive" : "mismatch" };
}

export function incrementHydrated(state: HydrationState): HydrationState {
  return state.phase === "interactive" ? { ...state, count: state.count + 1 } : state;
}

export type StreamingMode = "blocking" | "stream" | "error";

export function streamingTrace(mode: StreamingMode): RenderFrame[] {
  const stream = mode !== "blocking";
  return Array.from({ length: 5 }, (_, tick) => {
    const shell = stream ? tick >= 1 : tick >= 3;
    const tasks = stream ? tick >= 2 : tick >= 3;
    const membersFailed = mode === "error" && tick === 3;
    const members = tick >= 3 && !membersFailed;
    const detail = [
      "Ravi opens TaskSpace. The task list and member list can be prepared independently.",
      stream
        ? "Send the shell and placeholders. The slow member list does not block the title."
        : "This response waits for both lists before sending the document.",
      stream
        ? "The task list is ready and can replace its placeholder."
        : "Task data is ready, but the response is still waiting for members.",
      membersFailed
        ? "The member request failed. Keep the task list and present a local recovery action."
        : "Both sections are now visible. Code readiness is a separate milestone.",
      mode === "error"
        ? "A separate simulated retry obtains the members; keep the existing task list."
        : "The displayed sections remain available and the illustrative controls are ready.",
    ][tick];
    return {
      label: ["Request", "Shell", "Tasks", "Members", "Recover"][tick],
      producer: [
        tick >= 2 ? "Task result ready" : "Preparing tasks",
        membersFailed
          ? "Member result failed"
          : members
            ? "Member result ready"
            : "Preparing members",
      ],
      browser: [
        shell ? "TaskSpace dashboard" : "Waiting for document",
        tasks ? "Design task API · Review data model" : shell ? "Loading tasks…" : "Tasks not sent",
        membersFailed
          ? "Members unavailable · Retry"
          : members && shell
            ? "Ravi · Asha"
            : shell
              ? "Loading members…"
              : "Members not sent",
      ],
      status: membersFailed
        ? "Tasks retained · Members failed"
        : tick === 4
          ? mode === "error"
            ? "Members recovered"
            : "Dashboard interactive"
          : tasks && members && shell
            ? "Both sections visible"
            : tasks
              ? "Tasks visible · Members pending"
              : shell
                ? "Shell visible"
                : "Waiting for document",
      detail,
      mood: membersFailed ? "worried" : tick === 4 ? "happy" : "wait",
      ...(stream && tick === 1 ? { transfer: "HTML shell with fallbacks" } : {}),
      ...(stream && tick === 2 ? { transfer: "Task section ready" } : {}),
      ...(tick === 3 && !membersFailed
        ? { transfer: stream ? "Member section ready" : "Complete HTML response" }
        : {}),
      ...(mode === "error" && tick === 4
        ? { transfer: "Retry member read · successful result" }
        : {}),
    };
  });
}

export type BoundaryMode = "all-client" | "split" | "islands";

export function componentBoundaryTrace(mode: BoundaryMode): RenderFrame[] {
  const clientKb = mode === "all-client" ? 72 : mode === "split" ? 24 : 12;
  return [
    {
      label: "Design",
      producer: ["Product description", "Quantity selector", "Independent reviews toggle"],
      browser: ["No document yet"],
      status: "Choose which code belongs in the browser",
      detail:
        "The product description needs no event handler. The quantity and reviews controls need interaction.",
      mood: "think",
    },
    {
      label: "Deliver",
      producer: [
        mode === "all-client"
          ? "All feature modules included in the client plan"
          : "Description generated outside interactive modules",
        "Serialized public product values only",
      ],
      browser: [
        "Illustrative client code: " + clientKb + " KiB",
        "Shared runtime and other assets excluded",
      ],
      status: "Browser code allocation",
      detail:
        mode === "all-client"
          ? "A client component tree can still be pre-rendered on the server. Its client modules are needed for hydration."
          : mode === "split"
            ? "The Server Component implementation stays outside the client bundle. Interactive Client Components receive allowed data."
            : "Independent interactive islands sit inside a mostly static document. Each island has its own activation boundary.",
      mood: "explain",
      transfer: "HTML and the selected client entry modules",
    },
    {
      label: "Activate",
      producer: ["Product data remains authoritative at the service"],
      browser: [
        "Keyboard description readable",
        "Quantity selector: ready",
        mode === "islands" ? "Reviews island: activation deferred" : "Reviews toggle: ready",
      ],
      status: mode === "islands" ? "Quantity island ready" : "Interactive controls ready",
      detail:
        "The illustrative module sizes are chosen for comparison, not actual bundle measurements. Less client code can reduce work, but fetching, rendering and interactivity still have costs.",
      mood: "happy",
    },
    {
      label: "Reviews",
      producer: ["Reviews requested only when needed in the island variant"],
      browser: ["Description visible", "Quantity selector ready", "Reviews toggle ready"],
      status: "Requested interaction available",
      detail:
        "An island may load and activate later. Do not split tightly coordinated controls without planning shared state and focus.",
      mood: "happy",
    },
  ];
}

export type NavigationEntry = { path: string; scroll: number };
export type NavigationState = {
  entries: NavigationEntry[];
  index: number;
  scroll: number;
  restore: boolean;
  status: string;
};

const listPath = "/tasks?status=todo";

export function initialNavigation(restore = true): NavigationState {
  return {
    entries: [{ path: listPath, scroll: 0 }],
    index: 0,
    scroll: 0,
    restore,
    status: "Task list opened",
  };
}

export function rememberScroll(state: NavigationState, scroll: number): NavigationState {
  return {
    ...state,
    scroll,
    entries: state.entries.map((entry, index) =>
      index === state.index ? { ...entry, scroll } : entry,
    ),
    status: "Position saved for this history entry",
  };
}

export function navigate(state: NavigationState, path: string, replace = false): NavigationState {
  if (replace) {
    return {
      ...state,
      entries: state.entries.map((entry, index) =>
        index === state.index ? { path, scroll: 0 } : entry,
      ),
      scroll: 0,
      status: "Current history entry replaced",
    };
  }
  const entries = [...state.entries.slice(0, state.index + 1), { path, scroll: 0 }];
  return {
    ...state,
    entries,
    index: entries.length - 1,
    scroll: 0,
    status: "New history entry pushed",
  };
}

export function traverse(state: NavigationState, delta: -1 | 1): NavigationState {
  const index = state.index + delta;
  if (index < 0 || index >= state.entries.length) return state;
  return {
    ...state,
    index,
    scroll: state.restore ? state.entries[index].scroll : 0,
    status: state.restore ? "History position restored" : "History visited · Reset to top",
  };
}

export function directNavigation(state: NavigationState, path: string): NavigationState {
  return {
    entries: [{ path, scroll: 0 }],
    index: 0,
    scroll: 0,
    restore: state.restore,
    status: "Direct URL resolved without prior list state",
  };
}

export function currentRoute(state: NavigationState) {
  return state.entries[state.index].path;
}

export function routeTitle(path: string) {
  if (path === "/tasks/t-1") return "Design task API";
  if (path === "/tasks?status=done") return "Done tasks";
  if (path === listPath) return "To-do tasks";
  return "Not found";
}

export type RouteMode = "eager" | "split" | "failure";

export function routeLoadingTrace(mode: RouteMode): RenderFrame[] {
  const eager = mode === "eager";
  const failed = mode === "failure";
  return [
    {
      label: "List",
      producer: ["Shared shell: 30 KiB", "List module: 18 KiB", "Details module: 42 KiB"],
      browser: ["Task list visible", "Feature modules transferred: " + (eager ? 90 : 48) + " KiB"],
      status: "List route ready",
      detail:
        "The numbers describe hypothetical module sizes, excluding other assets and compression differences.",
      mood: "think",
    },
    {
      label: "Navigate",
      producer: [
        eager ? "Details module already loaded" : "Request the details module",
        "Read task data",
      ],
      browser: ["Shared navigation remains available", "Task detail loading state"],
      status: "Navigation pending",
      detail:
        "A route can load data and code concurrently. Prefetch may move some work earlier, but costs network and memory.",
      mood: "tap",
      ...(eager ? {} : { transfer: "Details module requested · 42 KiB" }),
    },
    {
      label: "Settle",
      producer: [failed ? "Details chunk failed" : "Details chunk available", "Task read complete"],
      browser: failed
        ? ["Shared navigation remains available", "Could not load task details · Retry"]
        : ["Design task API", "Feature modules transferred: 90 KiB"],
      status: failed ? "Route boundary caught failure" : "Details route ready",
      detail: failed
        ? "A local boundary handles this modeled chunk failure without discarding the whole application."
        : "Load the route using its validated data and code. Move focus appropriately to new content.",
      mood: failed ? "worried" : "happy",
    },
    {
      label: "Recover",
      producer: ["Details module available", "Current task data validated"],
      browser: ["Design task API", "Shared navigation remains available"],
      status: failed ? "Route recovered" : "Navigation complete",
      detail: failed
        ? "The fixture succeeds on retry. A deployment version mismatch can instead require a guarded reload; avoid infinite retries."
        : "On later navigation, eligible cached modules may be reused. Data freshness is a separate policy.",
      mood: "happy",
    },
  ];
}
