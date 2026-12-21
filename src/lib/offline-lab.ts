export type Network = "online" | "offline";
export type CachedView = { version: number; status: string; savedAt: number };
export type OfflineOperation = { id: string; baseVersion: number; status: string };
export type SyncResult = {
  status: "applied" | "conflict" | "already-applied";
  version: number;
  message: string;
};
export function readBoard(network: Network, cached: CachedView | null) {
  if (network === "online")
    return "Fetch an authorized server snapshot; update the local cache after success.";
  if (!cached) return "No offline copy exists. Explain that this board is unavailable.";
  return "Show cached version " + cached.version + " as offline and possibly stale.";
}
export function enqueue(queue: readonly OfflineOperation[], operation: OfflineOperation) {
  if (queue.some((item) => item.id === operation.id)) return [...queue];
  return [...queue, operation];
}
export function syncOperation(
  operation: OfflineOperation,
  serverVersion: number,
  seenIds: readonly string[],
): SyncResult {
  if (seenIds.includes(operation.id))
    return {
      status: "already-applied",
      version: serverVersion,
      message: "Already accepted: do not apply twice.",
    };
  if (operation.baseVersion !== serverVersion)
    return {
      status: "conflict",
      version: serverVersion,
      message: "Version conflict: preserve both edits and ask for resolution.",
    };
  return {
    status: "applied",
    version: serverVersion + 1,
    message: "Server accepted the idempotent operation.",
  };
}
export function storageDecision(bytesUsed: number, bytesLimit: number, essential: boolean) {
  if (bytesUsed <= bytesLimit) return "Within this illustrative quota.";
  return essential
    ? "Protect unsynced work; request space or export before clearing anything."
    : "Evict reproducible cached data before touching unsynced work.";
}
export function updateDecision(hasUnsyncedWork: boolean, hasOpenEditor: boolean) {
  return hasUnsyncedWork || hasOpenEditor
    ? "Wait: warn the user and preserve work before activating the new worker."
    : "Safe to offer a refresh after the new worker is installed.";
}
