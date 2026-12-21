export type Transport = "polling" | "long-polling" | "sse" | "websocket";
export const transports: Record<Transport, [string, string, string]> = {
  polling: [
    "Client → server → client",
    "Request every interval, even without updates.",
    "Simple; repeated requests and stale intervals.",
  ],
  "long-polling": [
    "Client → server (wait) → client",
    "Server holds a request until update or timeout; client repeats.",
    "More responsive, but held requests and reconnect overhead.",
  ],
  sse: [
    "Server → browser",
    "EventSource reads a one-way HTTP stream with event IDs.",
    "Simple browser receive channel; writes need separate requests.",
  ],
  websocket: [
    "Browser ↔ server",
    "A WebSocket exchanges application messages in both directions.",
    "Bidirectional; app owns reconnect, auth, ordering and heartbeat.",
  ],
};
export type Board = { version: number; status: string; seen: string[] };
export const initialBoard: Board = { version: 4, status: "todo", seen: [] };
export function applyEvent(board: Board, event: { id: string; version: number; status: string }) {
  if (board.seen.includes(event.id)) return { board, message: "Duplicate event ignored." };
  if (event.version <= board.version) return { board, message: "Older version ignored." };
  if (event.version > board.version + 1)
    return { board, message: "Gap detected. Fetch a fresh authorized snapshot." };
  return {
    board: { version: event.version, status: event.status, seen: [...board.seen, event.id] },
    message: "Applied event " + event.id + ".",
  };
}
export function retryDelay(attempt: number) {
  return Math.min(8000, 500 * 2 ** Math.max(0, Math.floor(attempt) - 1));
}
export function reconnect(session: boolean, cursor: boolean) {
  if (!session) return "Stop and reauthenticate before resubscribing.";
  if (!cursor) return "Cursor expired: fetch authorized snapshot and start at new cursor.";
  return "Resume from last acknowledged event ID; deduplicate replay.";
}
export function capacity(incoming: number, bounded: boolean) {
  return {
    queued: bounded ? Math.min(8, incoming) : incoming,
    overflow: bounded ? Math.max(0, incoming - 8) : 0,
  };
}
export function presence(now: number, last: number) {
  return now - last <= 30
    ? "Recently seen; not proof of online presence."
    : "Possibly disconnected; show away or reconnecting.";
}
