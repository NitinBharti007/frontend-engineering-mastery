export type FlagConfig = { enabled: boolean; percentage: number; salt: number };
export function bucket(userId: number, salt: number): number {
  if (!Number.isSafeInteger(userId) || userId < 0 || !Number.isSafeInteger(salt) || salt < 0)
    return 0;
  return (userId * 37 + salt * 17) % 100;
}
export function assigned(userId: number, flag: FlagConfig): boolean {
  return (
    flag.enabled &&
    Number.isFinite(flag.percentage) &&
    bucket(userId, flag.salt) < Math.max(0, Math.min(100, flag.percentage))
  );
}
export function rolloutImpact(users: readonly number[], flag: FlagConfig) {
  return { eligible: users.filter((id) => assigned(id, flag)).length, total: users.length };
}
export type Variant = "control" | "treatment";
export function variant(userId: number, experimentSalt: number): Variant {
  return bucket(userId, experimentSalt) < 50 ? "control" : "treatment";
}
export function experimentSummary(
  control: { conversions: number; visitors: number },
  treatment: { conversions: number; visitors: number },
) {
  const rate = (group: { conversions: number; visitors: number }) =>
    group.visitors > 0 && group.conversions >= 0 && group.conversions <= group.visitors
      ? group.conversions / group.visitors
      : 0;
  return {
    controlRate: rate(control),
    treatmentRate: rate(treatment),
    liftPoints: Math.round((rate(treatment) - rate(control)) * 10000) / 100,
  };
}
export function guardrail(input: {
  errorRate: number;
  latencyP95: number;
  errorLimit: number;
  latencyLimit: number;
}) {
  const reasons = [
    input.errorRate > input.errorLimit ? "error rate" : "",
    input.latencyP95 > input.latencyLimit ? "p95 latency" : "",
  ].filter(Boolean);
  return { continueRollout: reasons.length === 0, reasons };
}
export function flagDecision(input: {
  killSwitch: boolean;
  dependencyHealthy: boolean;
  percentage: number;
  userId: number;
}) {
  if (input.killSwitch || !input.dependencyHealthy) return "old experience";
  return assigned(input.userId, { enabled: true, percentage: input.percentage, salt: 3 })
    ? "new experience"
    : "old experience";
}
