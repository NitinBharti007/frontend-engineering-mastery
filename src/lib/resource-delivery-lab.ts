/** Deterministic examples; not measured networks, bundles or hosting bills. */
export type NodeView = { name: string; lines: string[]; arrow?: "up" | "down"; message?: string };
export type Bar = {
  label: string;
  value: number;
  max: number;
  start?: number;
  tone?: "important" | "optional";
  caption: string;
};
export type Frame = {
  label: string;
  status: string;
  detail: string;
  nodes: NodeView[];
  bars?: Bar[];
  mood: "think" | "tap" | "wait" | "happy" | "worried" | "explain";
};
const node = (name: string, ...lines: string[]): NodeView => ({ name, lines });
const link = (view: NodeView, arrow: "up" | "down", message: string): NodeView => ({
  ...view,
  arrow,
  message,
});
const frame = (
  label: string,
  status: string,
  detail: string,
  nodes: NodeView[],
  mood: Frame["mood"] = "explain",
  bars?: Bar[],
): Frame => ({ label, status, detail, nodes, mood, bars });

export type EdgePolicy = "forward" | "fresh" | "expired" | "private";
export function edgeTrace(policy: EdgePolicy): Frame[] {
  const privateData = policy === "private";
  const store = policy === "fresh" || policy === "expired";
  const hit = policy === "fresh";
  const resource = privateData ? "Authorized task list" : "Public keyboard image";
  return [
    frame(
      "Request",
      "First request reaches origin",
      "Asha has no cached copy. The edge forwards this first request.",
      [
        link(node("Browser · Asha", resource), "down", "Request resource"),
        link(node("Nearby edge", "No reusable response"), "down", "Forward request"),
        node("Origin service", "Prepare first response", "Origin reads: 0"),
      ],
      "tap",
    ),
    frame(
      "Response",
      "First response delivered",
      privateData
        ? "Authorize Asha. Do not store this private response in shared storage."
        : "Store the public image only when the policy allows reuse.",
      [
        link(
          node("Browser · Asha", privateData ? "Asha's tasks" : "Image a1 received"),
          "up",
          "Response to Asha",
        ),
        link(
          node("Nearby edge", store ? "Public image a1 stored" : "Not stored"),
          "up",
          "Origin response",
        ),
        node("Origin service", "Origin reads: 1"),
      ],
      "happy",
    ),
    frame(
      "Next visit",
      hit
        ? "Fresh edge hit"
        : policy === "expired"
          ? "Expired entry needs origin check"
          : "Request forwarded",
      hit
        ? "Ravi requests the same eligible public resource."
        : privateData
          ? "Authorize Ravi independently. Never reuse Asha's private response for him."
          : "This fixture forwards the request. A real cache may validate an old entry.",
      [
        link(node("Browser · Ravi", resource), "down", "New request"),
        ...(hit
          ? [
              node("Nearby edge", "Fresh public image a1"),
              node("Origin service", "No second read", "Origin reads: 1"),
            ]
          : [
              link(
                node(
                  "Nearby edge",
                  policy === "expired" ? "Entry expired" : "No reusable shared response",
                ),
                "down",
                "Forward request",
              ),
              node("Origin service", "Second read required", "Origin reads: 1"),
            ]),
      ],
      "wait",
    ),
    frame(
      "Delivered",
      hit
        ? "Two visitors · One origin read"
        : privateData
          ? "Private responses remain separate"
          : "Two visitors · Two origin reads",
      hit
        ? "Both browsers receive bytes; only the first request needs the origin."
        : privateData
          ? "Ravi gets his own authorized tasks. Access control remains with the service."
          : "The second response follows the cache policy.",
      [
        link(
          node("Browser · Ravi", privateData ? "Ravi's tasks" : "Image a1 received"),
          "up",
          "Response to Ravi",
        ),
        ...(hit
          ? [
              node("Nearby edge", "Served fresh cached image"),
              node("Origin service", "Origin reads: 1"),
            ]
          : [
              link(
                node(
                  "Nearby edge",
                  store ? "Eligible response refreshed" : "Forwarded without storing",
                ),
                "up",
                "Origin response",
              ),
              node("Origin service", "Origin reads: 2"),
            ]),
      ],
      "happy",
    ),
  ];
}

export type Transport = "h1" | "h2" | "h3";
export function transportTrace(mode: Transport): Frame[] {
  const h1 = mode === "h1";
  const h3 = mode === "h3";
  return Array.from({ length: 5 }, (_, step) => {
    const css = step >= 1 ? "Ready" : "Receiving";
    const image =
      step === 0 && h1
        ? "Queued"
        : step < 2
          ? "Receiving"
          : step < 4
            ? "Waiting for lost bytes"
            : "Ready";
    const script =
      step === 4 || (step >= 3 && h3)
        ? "Ready"
        : h1
          ? "Queued on this connection"
          : step >= 2 && !h3
            ? "Waiting for missing TCP bytes"
            : "Receiving";
    const detail = [
      "All resources are known. Use one already-open connection for each case.",
      h1
        ? "The stylesheet completes, then the image uses the non-pipelined connection."
        : "The stylesheet completes while other streams are active.",
      h1
        ? "Lost image bytes delay the current response; the script is queued."
        : h3
          ? "The image stream needs recovery. An independent QUIC stream can still progress."
          : "Missing TCP bytes prevent later bytes from reaching HTTP/2 streams on this connection.",
      h3
        ? "Under our assumed congestion conditions, the script completes while the image waits."
        : "The script still waits in this example. HTTP/1.1 browsers can also use other connections.",
      "Recovery and remaining delivery finish. These events are not equal-duration network measurements.",
    ][step];
    return frame(
      ["Start", "Styles ready", "Loss", "Other stream", "Recovered"][step],
      step === 4
        ? "All resources ready"
        : step === 3
          ? h3
            ? "Independent script stream ready"
            : "Script still waiting"
          : step === 2
            ? "Image data lost"
            : step === 1
              ? "Stylesheet ready"
              : "Delivery started",
      detail,
      [
        link(
          node(
            "Browser · Resource state",
            "Stylesheet: " + css,
            "Product image: " + image,
            "Application script: " + script,
          ),
          "up",
          "Resource data",
        ),
        node(
          "Delivery connection",
          h1
            ? "HTTP/1.1 · One non-pipelined connection"
            : h3
              ? "HTTP/3 · QUIC streams"
              : "HTTP/2 · Streams over one TCP connection",
          step === 2 || step === 3 ? "Loss recovery pending" : "No outstanding loss in this step",
        ),
      ],
      step === 4 ? "happy" : step === 2 || step === 3 ? "worried" : "wait",
    );
  });
}

export type Encoding = "identity" | "gzip" | "br";
export function compressionPlan(encoding: Encoding, mbps = 2) {
  const deliveredKiB = { identity: 240, gzip: 88, br: 72 }[encoding];
  return {
    originalKiB: 240,
    deliveredKiB,
    saved: Math.round((1 - deliveredKiB / 240) * 100),
    ms: Math.round(((deliveredKiB * 1024 * 8) / (mbps * 1000000)) * 1000),
  };
}
export function compressionTrace(encoding: Encoding): Frame[] {
  const plan = compressionPlan(encoding);
  return [
    frame(
      "Original",
      "Same document before encoding",
      "Predict how many bytes the link carries. The decoded document remains 240 KiB.",
      [node("Origin", "Original: 240 KiB", "Selected encoding: " + encoding)],
      "think",
    ),
    frame(
      "Transfer",
      "Transfer-only estimate: " + plan.ms + " ms",
      "Example link: 2 megabits per second. Setup, waiting, headers, processing and decompression are excluded.",
      [
        link(
          node("Browser", "Accept-Encoding allows selected format", "Decoded size will be 240 KiB"),
          "up",
          "Encoded response",
        ),
        node(
          "Origin",
          "Content encoding: " + (encoding === "identity" ? "none" : encoding),
          "Transferred: " + plan.deliveredKiB + " KiB",
          "Byte saving: " + plan.saved + "%",
        ),
      ],
      "wait",
      [
        { label: "Original", value: 240, max: 240, caption: "240 KiB" },
        {
          label: "Transferred",
          value: plan.deliveredKiB,
          max: 240,
          caption: plan.deliveredKiB + " KiB",
          tone: "important",
        },
      ],
    ),
    frame(
      "Decode",
      "Original content recovered",
      "Lossless decompression restores the original bytes. Use the separate Node.js example for actual compressed sizes.",
      [
        node("Browser", "Decoded document: 240 KiB", "Same content"),
        node("Origin", "Original representation unchanged"),
      ],
      "happy",
    ),
  ];
}

export type BundlePolicy = "full" | "shake" | "split" | "unsafe";
const modules = [
  {
    id: "entry",
    name: "Application entry",
    size: 16,
    imports: "Board, theme, helpers; editor in eager build",
  },
  { id: "board", name: "Task board", size: 28, imports: "Format helper, shared helpers" },
  { id: "format", name: "Format helper", size: 8, imports: "No dependencies" },
  { id: "theme", name: "Theme CSS", size: 6, imports: "Required import side effect" },
  { id: "shared", name: "Shared helpers", size: 12, imports: "Also used by editor" },
  {
    id: "report",
    name: "Unused report helper",
    size: 34,
    imports: "Pure unused export in fixture",
  },
  { id: "editor", name: "Heavy editor", size: 72, imports: "Shared helpers" },
] as const;
export function bundlePlan(policy: BundlePolicy) {
  const rows = modules.map((item) => ({
    ...item,
    phase:
      item.id === "report" && policy !== "full"
        ? "Removed"
        : item.id === "theme" && policy === "unsafe"
          ? "Removed"
          : item.id === "editor" && (policy === "split" || policy === "unsafe")
            ? "Deferred"
            : "Initial",
  }));
  const total = (phase: string) =>
    rows.filter((item) => item.phase === phase).reduce((sum, item) => sum + item.size, 0);
  return {
    rows,
    initial: total("Initial"),
    later: total("Deferred"),
    removed: total("Removed"),
    styled: policy !== "unsafe",
  };
}
export function bundleTrace(policy: BundlePolicy): Frame[] {
  const plan = bundlePlan(policy);
  const graph = node(
    "Module graph · Entry and dependencies",
    ...plan.rows.map(
      (item) => item.name + " · " + item.size + " KiB · " + item.phase + " — " + item.imports,
    ),
  );
  const bars: Bar[] = [
    {
      label: "Initial feature assets",
      value: plan.initial,
      max: 176,
      caption: plan.initial + " KiB",
      tone: "important",
    },
    { label: "Deferred modules", value: plan.later, max: 176, caption: plan.later + " KiB" },
    {
      label: "Removed assets",
      value: plan.removed,
      max: 176,
      caption: plan.removed + " KiB",
      tone: "optional",
    },
  ];
  return [
    frame(
      "Build",
      "Inspect the module graph",
      "Predict which modules the board needs. Shared helpers are also used by the editor.",
      [graph],
      "think",
      bars,
    ),
    frame(
      "Board",
      plan.styled ? "Initial feature assets: " + plan.initial + " KiB" : "Smaller but broken build",
      plan.styled
        ? "The initial group arrives with the theme."
        : "Incorrect side-effect information removed a required style import. Smaller is not always correct.",
      [
        node(
          "Browser · TaskSpace",
          plan.styled ? "Board styled; task visible" : "Board visible; required theme missing",
          "Initial assets: " + plan.initial + " KiB",
        ),
        graph,
      ],
      plan.styled ? "happy" : "worried",
      bars,
    ),
    frame(
      "Editor",
      plan.styled ? "Editor available" : "Theme still missing",
      "Splitting delays a necessary download. Tree shaking removes proven unused code. Shared helpers are reused here.",
      [
        node(
          "Browser",
          "Editor opened",
          "Feature assets transferred: " + (plan.initial + plan.later) + " KiB",
          plan.styled ? "Theme included" : "Theme missing",
        ),
        node("Build", "Deferred code loaded: " + plan.later + " KiB"),
      ],
      "explain",
      bars,
    ),
  ];
}

export type PriorityPolicy = "competing" | "critical" | "overprefetch";
const resources = {
  analytics: { name: "Optional analytics", size: 90 },
  css: { name: "Main stylesheet", size: 30 },
  app: { name: "Application script", size: 60 },
  hero: { name: "Main product image", size: 100 },
  next: { name: "Unused next-page prefetch", size: 80 },
} as const;
export function resourceSchedule(policy: PriorityPolicy) {
  const order: (keyof typeof resources)[] =
    policy === "competing"
      ? ["analytics", "css", "app", "hero", "next"]
      : policy === "overprefetch"
        ? ["next", "css", "hero", "app", "analytics"]
        : ["css", "hero", "app", "analytics"];
  let time = 0;
  const rows = order.map((id) => {
    const start = time;
    time += resources[id].size;
    return { id, ...resources[id], start, end: time };
  });
  return {
    rows,
    heroReady: rows.find((row) => row.id === "hero")!.end,
    total: time,
    unused: order.includes("next") ? 80 : 0,
  };
}
export function priorityTrace(policy: PriorityPolicy): Frame[] {
  const plan = resourceSchedule(policy);
  return [
    frame(
      "Predict",
      "Which resource finishes first?",
      "Assume one transfer slot at 1 KiB per millisecond, with every resource known. Predict the main image completion.",
      [
        node("Current page", "Stylesheet: 30 KiB", "Main image: 100 KiB", "Script: 60 KiB"),
        node("Optional work", "Analytics: 90 KiB", "Potential next page: 80 KiB"),
      ],
      "think",
    ),
    frame(
      "Schedule",
      "Main image delivered at " + plan.heroReady + " ms",
      "The bars use a shared 0–360 ms scale. Real browsers can schedule concurrent transfers. This is not a Largest Contentful Paint measurement.",
      [
        node(
          "Modeled transfer",
          "Total: " + plan.total + " KiB",
          "Unused prefetch: " + plan.unused + " KiB",
        ),
      ],
      policy === "critical" ? "happy" : "wait",
      plan.rows.map((row) => ({
        label: row.name,
        start: row.start,
        value: row.size,
        max: 360,
        caption: row.start + "–" + row.end + " ms · " + row.size + " KiB",
        tone:
          row.id === "hero"
            ? "important"
            : row.id === "analytics" || row.id === "next"
              ? "optional"
              : undefined,
      })),
    ),
  ];
}

export type MediaCase = "original" | "phone1" | "phone2" | "desktop" | "optimized";
export function mediaPlan(policy: MediaCase) {
  const slot = policy === "desktop" ? 800 : 320;
  const dpr = policy === "phone1" ? 1 : 2;
  const target = slot * dpr;
  const candidates = [
    { width: 480, size: 40 },
    { width: 800, size: 78 },
    { width: 1600, size: 220 },
    { width: 2400, size: 460 },
  ];
  const image =
    policy === "original" ? candidates[3] : candidates.find((item) => item.width >= target)!;
  const font = policy === "optimized" ? 32 : 96;
  return {
    slot,
    dpr,
    target,
    image,
    font,
    total: image.size + font,
    reserved: policy !== "original",
    fallback: policy === "optimized",
  };
}
export function mediaTrace(policy: MediaCase): Frame[] {
  const plan = mediaPlan(policy);
  return [
    frame(
      "Screen",
      "Choose a file for the display slot",
      "The model selects the smallest candidate at least as wide as the target. Real choices also depend on zoom, cache, network and browser.",
      [
        node(
          "Browser",
          "Layout slot: " + plan.slot + " CSS pixels",
          "Device pixel ratio: " + plan.dpr,
          "Target: " + plan.slot + " × " + plan.dpr + " = " + plan.target + " image pixels",
        ),
        node(
          "Available image files",
          "480w · 40 KiB",
          "800w · 78 KiB",
          "1600w · 220 KiB",
          "2400w · 460 KiB",
        ),
      ],
      "think",
    ),
    frame(
      "Deliver",
      "Image and font transfer: " + plan.total + " KiB",
      "Choose enough image detail, reserve its space, and keep text readable while the font loads.",
      [
        node(
          "Product card",
          "Selected file: " + plan.image.width + " image pixels · " + plan.image.size + " KiB",
          plan.reserved ? "Image space reserved" : "No reserved space in this fixture",
        ),
        node(
          "Font policy",
          "Font: " + plan.font + " KiB",
          plan.fallback
            ? "Fallback text available early; subset includes required characters"
            : "Example font briefly blocks text",
        ),
      ],
      policy === "optimized" ? "happy" : "explain",
      [
        {
          label: "Image",
          value: plan.image.size,
          max: 460,
          caption: plan.image.size + " KiB",
          tone: "important",
        },
        { label: "Font", value: plan.font, max: 460, caption: plan.font + " KiB" },
      ],
    ),
  ];
}

export type ReleasePolicy = "remove" | "retain";
export function releaseTrace(policy: ReleasePolicy): Frame[] {
  const retain = policy === "retain";
  return [
    frame(
      "Release A",
      "Old tab is working",
      "The split editor has not yet been loaded by this tab.",
      [
        node("Open browser tab", "Document A", "References editor.a1.js"),
        node("Delivery storage", "editor.a1.js available", "Active release: A"),
      ],
      "think",
    ),
    frame(
      "Publish B",
      "New release published",
      "Upload new immutable files before activating the new document. Existing tabs still refer to old files.",
      [
        node("Old browser tab", "Document A · still open", "References editor.a1.js"),
        node(
          "Delivery storage",
          "editor.b2.js available",
          retain ? "editor.a1.js retained" : "editor.a1.js deleted",
          "Active release: B",
        ),
      ],
      "wait",
    ),
    frame(
      "Open editor",
      retain ? "Old tab remains compatible" : "Old chunk request failed",
      retain
        ? "The old document gets the file it was built to use."
        : "An uncached old chunk is gone. Repeating the same missing URL cannot repair it.",
      [
        link(
          node(
            "Old browser tab",
            "Request editor.a1.js",
            retain ? "Editor A loaded" : "Chunk unavailable · local error",
          ),
          "down",
          "Request old hashed URL",
        ),
        node(
          "Delivery storage",
          retain ? "200 · Compatible file" : "404 · Old file missing",
          "New file: editor.b2.js",
        ),
      ],
      retain ? "happy" : "worried",
    ),
    frame(
      "Recover",
      retain ? "Compatible release retained" : "Guarded reload recovered",
      retain
        ? "Retain immutable files within a planned compatibility window. Plan cleanup and rollback."
        : "Explain the update, protect unsaved work, then reload with the user's approval. Avoid infinite reloads.",
      [
        node(
          "Browser",
          retain ? "Continue with document A" : "Draft preserved; user chooses reload",
          retain ? "Editor A available" : "Document B loads editor.b2.js",
        ),
        node("Delivery storage", "Active release: B", "editor.b2.js available"),
      ],
      "explain",
    ),
  ];
}

export type ScalePolicy = "no-cache" | "cached" | "optimized";
export function scalePlan(policy: ScalePolicy) {
  const visits = 1000000;
  const sizeKiB = policy === "optimized" ? 200 : 600;
  const hitPercent = policy === "no-cache" ? 0 : 90;
  const originRequests = (visits * (100 - hitPercent)) / 100;
  const browserGB = (visits * sizeKiB * 1024) / 1000000000;
  const originGB = (originRequests * sizeKiB * 1024) / 1000000000;
  const thirdPartyRequests = policy === "optimized" ? visits * 0.2 : visits;
  const thirdPartyGB = (thirdPartyRequests * 100 * 1024) / 1000000000;
  return {
    visits,
    sizeKiB,
    hitPercent,
    originRequests,
    browserGB,
    originGB,
    thirdPartyRequests,
    thirdPartyGB,
    cost: browserGB * 2 + originGB * 5,
  };
}
export function scaleTrace(policy: ScalePolicy): Frame[] {
  const plan = scalePlan(policy);
  return [
    frame(
      "Estimate",
      "One million modeled visits",
      "One aggregate public response per visit; no browser cache. Predict origin requests and browser-facing bytes.",
      [
        node(
          "Traffic",
          "Visits: 1,000,000",
          "Public response: " + plan.sizeKiB + " KiB",
          "Edge hit rate: " + plan.hitPercent + "%",
        ),
      ],
      "think",
    ),
    frame(
      "Deliver",
      "Origin requests: " + plan.originRequests.toLocaleString("en-US"),
      "A fresh edge hit saves an origin read, but the visitor still downloads the response.",
      [
        node("Browser-facing delivery", plan.browserGB.toFixed(2) + " GB"),
        node("Origin transfer", plan.originGB.toFixed(2) + " GB"),
      ],
      "explain",
      [
        { label: "Edge requests", value: plan.visits, max: plan.visits, caption: "1,000,000" },
        {
          label: "Origin requests",
          value: plan.originRequests,
          max: plan.visits,
          caption: plan.originRequests.toLocaleString("en-US"),
          tone: "important",
        },
      ],
    ),
    frame(
      "Cost",
      "Modeled public transfer cost: ₹" + plan.cost.toFixed(2),
      "Fictional rates: ₹2 per GB to browsers plus ₹5 per GB from origin. Not a hosting quote. Other fees and private requests are excluded.",
      [
        node(
          "Public transfer",
          "Browser-facing: " + plan.browserGB.toFixed(2) + " GB",
          "Origin: " + plan.originGB.toFixed(2) + " GB",
        ),
        node(
          "Optional third-party script · separate",
          "100 KiB per load",
          "Loads: " + plan.thirdPartyRequests.toLocaleString("en-US"),
          "Transfer: " + plan.thirdPartyGB.toFixed(2) + " GB",
          policy === "optimized"
            ? "20% of visits have eligible intent"
            : "Every visit loads the script",
        ),
      ],
      "happy",
    ),
  ];
}
