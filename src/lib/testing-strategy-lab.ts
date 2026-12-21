export type TestLayer = "unit" | "integration" | "e2e";
export type Scenario = { id: string; layer: TestLayer; risk: string; cost: number };
export const scenarios: readonly Scenario[] = [
  { id: "price", layer: "unit", risk: "Wrong total", cost: 1 },
  { id: "retry", layer: "integration", risk: "Duplicate request", cost: 3 },
  { id: "checkout", layer: "e2e", risk: "Broken purchase", cost: 8 },
];
export function coverage(suite: readonly string[]) {
  const selected = scenarios.filter((s) => suite.includes(s.id));
  return {
    riskCount: selected.length,
    cost: selected.reduce((n, s) => n + s.cost, 0),
    missing: scenarios.filter((s) => !suite.includes(s.id)).map((s) => s.id),
  };
}
export type Request = { status: number; latency: number; payload: string };
export function contractCheck(response: Request) {
  return response.status === 200 && response.latency <= 1000 && response.payload === "task:ready";
}
export function flakyOutcome(seed: number, useStableWait: boolean) {
  const arrival = seed % 2 === 0 ? 250 : 750;
  return { arrival, passed: useStableWait || arrival <= 500 };
}
export function releaseGate(checks: {
  critical: boolean;
  accessibility: boolean;
  performance: boolean;
  flaky: boolean;
}) {
  const failures = Object.entries(checks)
    .filter(([, passed]) => !passed)
    .map(([key]) => key);
  return { allowed: failures.length === 0, failures };
}
