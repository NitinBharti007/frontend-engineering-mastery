/** Bounded, deterministic fixtures for inclusive interaction examples. */
export const taskOptions = [
  { id: "design", label: "Design task card" },
  { id: "build", label: "Build task form" },
  { id: "test", label: "Test keyboard flow" },
  { id: "docs", label: "Write accessibility docs" },
] as const;
export type TaskOption = (typeof taskOptions)[number];
export function matchingTasks(query: string): readonly TaskOption[] {
  const normalized = query.trim().toLowerCase();
  return taskOptions.filter((task) => task.label.toLowerCase().includes(normalized));
}
export function moveActive(length: number, current: number, direction: -1 | 1): number {
  if (length <= 0) return -1;
  if (current < 0 || current >= length) return direction === 1 ? 0 : length - 1;
  return (current + direction + length) % length;
}
export function tabDestination(length: number, current: number, key: string): number | null {
  if (length <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  if (key === "ArrowRight") return moveActive(length, current, 1);
  if (key === "ArrowLeft") return moveActive(length, current, -1);
  return null;
}
export type ContrastFixture = "weak" | "light" | "dark";
export const contrastPairs = {
  weak: { foreground: "#94a3b8", background: "#ffffff" },
  light: { foreground: "#172033", background: "#f8fafc" },
  dark: { foreground: "#f8fafc", background: "#111827" },
} satisfies Record<ContrastFixture, { foreground: string; background: string }>;
export function contrastAssessment(
  fixture: ContrastFixture,
  large: boolean,
  contrastRatio: (first: string, second: string) => number,
) {
  const pair = contrastPairs[fixture];
  const ratio = contrastRatio(pair.foreground, pair.background);
  const threshold = large ? 3 : 4.5;
  return { ...pair, ratio, threshold, passes: ratio >= threshold };
}
export type InviteDraft = { email: string; role: string };
export type InviteField = keyof InviteDraft;
export function inviteErrors(draft: InviteDraft): Partial<Record<InviteField, string>> {
  const errors: Partial<Record<InviteField, string>> = {};
  if (!draft.email.trim()) errors.email = "Enter an email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
    errors.email = "Enter an address like learner@example.com.";
  if (!["viewer", "editor"].includes(draft.role)) errors.role = "Choose a workspace role.";
  return errors;
}
export type Notice = "idle" | "pending" | "saved" | "failed";
export function transitionNotice(
  state: Notice,
  action: "start" | "accept" | "fail" | "reset",
): Notice {
  if (action === "reset") return "idle";
  if (action === "start") return state === "pending" ? state : "pending";
  if (state !== "pending") return state;
  return action === "accept" ? "saved" : "failed";
}
export const noticeText: Record<Notice, string> = {
  idle: "Ready to save.",
  pending: "Saving draft.",
  saved: "Draft saved.",
  failed: "Could not save draft. Retry when ready.",
};
