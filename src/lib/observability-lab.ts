export type Signal = { name: string; good: number; total: number };
export function successRate(good: number, total: number) {
  if (!Number.isFinite(good) || !Number.isFinite(total) || total <= 0 || good < 0 || good > total)
    return 0;
  return Math.round((good / total) * 10000) / 100;
}
export function errorBudget(total: number, target: number) {
  if (
    !Number.isFinite(total) ||
    total < 0 ||
    !Number.isFinite(target) ||
    target < 0 ||
    target > 100
  )
    return 0;
  return Math.floor((total * (100 - target)) / 100 + 1e-9);
}
export function percentile(values: readonly number[], percent: number) {
  if (!values.length || percent < 0 || percent > 100 || values.some((v) => !Number.isFinite(v)))
    return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil((percent / 100) * sorted.length) - 1)];
}
export type Event = { traceId: string; span: string; duration: number; error?: boolean };
export function traceSummary(events: readonly Event[], traceId: string) {
  const spans = events.filter((event) => event.traceId === traceId);
  return {
    spans: spans.length,
    slowest: [...spans].sort((a, b) => b.duration - a.duration)[0]?.span ?? "none",
    errors: spans.filter((event) => event.error).length,
  };
}
export function alertDecision(
  errors: number,
  requests: number,
  minimumRequests: number,
  thresholdPercent: number,
) {
  if (requests < minimumRequests || requests <= 0) return "insufficient traffic";
  return successRate(requests - errors, requests) < 100 - thresholdPercent ? "alert" : "healthy";
}
export function redact(event: { email?: string; token?: string; action: string; traceId: string }) {
  return {
    action: event.action,
    traceId: event.traceId,
    email: event.email ? "[redacted]" : undefined,
    token: event.token ? "[redacted]" : undefined,
  };
}
