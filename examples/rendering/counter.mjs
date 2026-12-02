/** Shared deterministic initial text; no DOM or server-specific APIs. */
export function counterText(count) {
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError("Invalid task count");
  return "Tasks completed: " + count;
}
