export type Suggestion = { id: string; label: string; category: string };
export const TASKS: Suggestion[] = [
  { id: "t1", label: "Design dashboard", category: "Design" },
  { id: "t2", label: "Deploy dashboard", category: "Engineering" },
  { id: "t3", label: "Debug checkout", category: "Engineering" },
  { id: "t4", label: "Review accessibility", category: "Quality" },
  { id: "t5", label: "Design notifications", category: "Design" },
  { id: "t6", label: "Document API", category: "Engineering" },
];
export function normalizeQuery(input: string) {
  return input.trim().toLocaleLowerCase("en");
}
export function suggest(
  input: string,
  tasks: readonly Suggestion[] = TASKS,
  limit = 5,
): Suggestion[] {
  const q = normalizeQuery(input);
  if (!q || !Number.isInteger(limit) || limit <= 0) return [];
  return tasks.filter((item) => item.label.toLocaleLowerCase("en").includes(q)).slice(0, limit);
}
export function searchState(input: {
  query: string;
  loading: boolean;
  error: boolean;
  results: readonly Suggestion[];
}) {
  if (!normalizeQuery(input.query)) return "idle";
  if (input.loading) return "loading";
  if (input.error) return "error";
  return input.results.length ? "results" : "empty";
}
export function acceptResponse(responseId: number, latestId: number) {
  return responseId === latestId;
}
export function nextIndex(current: number, direction: 1 | -1, count: number) {
  if (count <= 0) return -1;
  if (current < 0) return direction === 1 ? 0 : count - 1;
  return (current + direction + count) % count;
}
export function estimateRequests(keystrokes: number, pauses: number) {
  return {
    withoutDebounce: Math.max(0, keystrokes),
    withDebounce: Math.max(0, Math.min(keystrokes, pauses)),
  };
}
