export type Decision = { option: string; cost: number; risk: number; speed: number };
export function weightedScore(
  option: Decision,
  weights: { cost: number; risk: number; speed: number },
) {
  return option.cost * weights.cost + option.risk * weights.risk + option.speed * weights.speed;
}
export function migrationReady(state: {
  oldReaders: boolean;
  newReaders: boolean;
  backfilled: boolean;
  verified: boolean;
}) {
  return state.newReaders && state.backfilled && state.verified && !state.oldReaders;
}
export function compatibility(client: number, serverMin: number, serverMax: number) {
  return Number.isInteger(client) && client >= serverMin && client <= serverMax;
}
export function releaseGate(input: {
  tests: boolean;
  migrationSafe: boolean;
  rollbackReady: boolean;
  sloHealthy: boolean;
}) {
  return {
    ship: Object.values(input).every(Boolean),
    blockers: Object.entries(input)
      .filter(([, ready]) => !ready)
      .map(([name]) => name),
  };
}
export function riskRegister(
  items: readonly { likelihood: number; impact: number; mitigated: boolean }[],
) {
  return items.reduce(
    (total, item) => total + item.likelihood * item.impact * (item.mitigated ? 0.5 : 1),
    0,
  );
}
