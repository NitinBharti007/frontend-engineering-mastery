/** Original teaching models. Times, frame deadlines and visits are fictional. */
export const pipelineStages = [
  {
    label: "HTML",
    title: "Document tree",
    detail: "The browser parses the heading, paragraph and button into nodes.",
  },
  {
    label: "CSS",
    title: "Style rules",
    detail:
      "The browser parses the style rules. The button has a background and the text has a size.",
  },
  {
    label: "Style",
    title: "Styles resolved",
    detail: "Match selectors and resolve computed styles for the elements.",
  },
  {
    label: "Layout",
    title: "Boxes positioned",
    detail: "Find the sizes and positions of the visible boxes. The hidden note has no layout box.",
  },
  {
    label: "Paint",
    title: "Drawing prepared",
    detail:
      "Prepare the text, background and border drawing instructions; rasterize them into pixels as needed.",
  },
  {
    label: "Composite",
    title: "Frame presented",
    detail: "Combine the necessary surfaces in the correct order. Asha can see the product.",
  },
] as const;

export type ChangeKind = "width" | "color" | "transform";
export function changePath(kind: ChangeKind) {
  return {
    width: {
      stages: ["Style", "Layout", "Paint", "Composite"],
      summary: "Geometry changed; the neighboring card moves.",
      before: 72,
      after: 108,
    },
    color: {
      stages: ["Style", "Paint", "Composite"],
      summary: "Drawing changes; the neighboring card stays in place.",
      before: 72,
      after: 72,
    },
    transform: {
      stages: ["Style", "Composite (when eligible)"],
      summary: "The visual position changes without moving the neighbor's layout box.",
      before: 72,
      after: 72,
    },
  }[kind];
}

export type LayoutStrategy = "alternating" | "batched";
export type LayoutOperation = { kind: "write" | "read"; index: number };

export function layoutOperations(strategy: LayoutStrategy): LayoutOperation[] {
  const writes: LayoutOperation[] = Array.from({ length: 6 }, (_, index) => ({
    kind: "write",
    index,
  }));
  const reads: LayoutOperation[] = Array.from({ length: 6 }, (_, index) => ({
    kind: "read",
    index,
  }));
  return strategy === "batched"
    ? [...writes, ...reads]
    : writes.flatMap((write, index) => [write, reads[index]]);
}

export function readAfterWriteGroups(operations: LayoutOperation[]) {
  let dirty = false;
  let groups = 0;
  for (const operation of operations) {
    if (operation.kind === "write") dirty = true;
    else if (dirty) {
      groups += 1;
      dirty = false;
    }
  }
  return groups;
}

export type WorkMode = "blocking" | "yielding";
export type WorkSegment = { start: number; end: number; kind: "work" | "input" | "display" };

export function workSchedule(mode: WorkMode) {
  const clickAt = 10;
  const inputStart = mode === "blocking" ? 72 : 12;
  const inputEnd = inputStart + 4;
  const visibleAt = inputEnd + 4;
  const segments: WorkSegment[] =
    mode === "blocking"
      ? [{ start: 0, end: 72, kind: "work" }]
      : [{ start: 0, end: 12, kind: "work" }];
  segments.push({ start: inputStart, end: inputEnd, kind: "input" });
  segments.push({ start: inputEnd, end: visibleAt, kind: "display" });
  if (mode === "yielding") {
    for (let start = visibleAt; start < 80; start += 12) {
      segments.push({ start, end: start + 12, kind: "work" });
    }
  }
  return {
    clickAt,
    inputStart,
    inputEnd,
    visibleAt,
    wait: inputStart - clickAt,
    latency: visibleAt - clickAt,
    longest: mode === "blocking" ? 72 : 12,
    segments,
  };
}

export function frameInterval(hz: number) {
  if (!Number.isFinite(hz) || hz <= 0) throw new RangeError("Refresh rate must be positive");
  return 1000 / hz;
}

export type CleanupMode = "retain" | "release";
export type MemoryState = { active: boolean; visits: number; retained: number };
export function initialMemory(): MemoryState {
  return { active: false, visits: 0, retained: 0 };
}
export function openEditor(state: MemoryState): MemoryState {
  return state.active || state.visits >= 5
    ? state
    : { ...state, active: true, visits: state.visits + 1 };
}
export function closeEditor(state: MemoryState, mode: CleanupMode): MemoryState {
  return !state.active
    ? state
    : { ...state, active: false, retained: state.retained + (mode === "retain" ? 3 : 0) };
}

export type Metric = "lcp" | "inp" | "cls";
export type VitalGrade = "Good" | "Needs improvement" | "Poor";
const limits = { lcp: [2500, 4000], inp: [200, 500], cls: [0.1, 0.25] } as const;
export function gradeVital(metric: Metric, value: number): VitalGrade {
  const [good, poor] = limits[metric];
  return value <= good ? "Good" : value <= poor ? "Needs improvement" : "Poor";
}
export function percentile75(values: readonly number[]) {
  if (!values.length || values.some((value) => !Number.isFinite(value) || value < 0)) {
    throw new RangeError("Expected non-negative samples");
  }
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.75) - 1];
}
export type VitalCase = "baseline" | "image" | "input" | "stable" | "all";
export function vitalVisits(scenario: VitalCase) {
  const lcp =
    scenario === "image" || scenario === "all"
      ? [1300, 1700, 1800, 1900, 2000, 2300, 2600, 3200]
      : [1800, 2200, 2600, 3300, 3800, 4200, 4600, 5100];
  const inp =
    scenario === "input" || scenario === "all"
      ? [70, 100, 120, 140, 160, 180, 210, 280]
      : [100, 150, 200, 260, 290, 340, 410, 550];
  const cls =
    scenario === "stable" || scenario === "all"
      ? [0.01, 0.02, 0.03, 0.04, 0.05, 0.08, 0.12, 0.16]
      : [0.02, 0.05, 0.09, 0.14, 0.22, 0.28, 0.32, 0.4];
  return { lcp, inp, cls };
}

export type BudgetCase = "baseline" | "regression" | "repair";
export function budgetReport(scenario: BudgetCase) {
  const data = {
    baseline: [138, 2200, 150, 0.06],
    regression: [212, 3100, 390, 0.06],
    repair: [148, 2300, 170, 0.06],
  }[scenario];
  return [
    { name: "Initial JavaScript", limit: 160, unit: "KiB", actual: data[0] },
    { name: "Lab LCP", limit: 2500, unit: "ms", actual: data[1] },
    { name: "Total Blocking Time", limit: 200, unit: "ms", actual: data[2] },
    { name: "Lab CLS", limit: 0.1, unit: "", actual: data[3] },
  ].map((row) => ({ ...row, passed: row.actual <= row.limit }));
}
