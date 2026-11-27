"use client";

import { useSyncExternalStore } from "react";
import {
  isUuid,
  parseSyncSnapshot,
  projectPatch,
  type SyncPatch,
  type SyncSnapshot,
  type SyncReply,
} from "./progress-model";

type State = {
  mode: "checking" | "guest" | "account";
  status: "checking" | "local" | "saving" | "synced" | "offline" | "error" | "conflict";
  userId: string | null;
  snapshot: SyncSnapshot | null;
  pending: number;
};
const initial: State = {
  mode: "checking",
  status: "checking",
  userId: null,
  snapshot: null,
  pending: 0,
};
let state = initial;
let confirmed: SyncSnapshot | null = null;
let queue: SyncPatch[] = [];
let running = false;
let runningEpoch = 0;
let epoch = 0;
let conflict = false;
let rerun = false;
let lastVerifiedIdentity: string | null | undefined;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const get = () => state;
const server = () => initial;

function publish(next: State) {
  state = next;
  for (const listener of listeners) listener();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("fem-learning-progress-change"));
    window.dispatchEvent(new Event("fem-learning-track-change"));
  }
}

function clear(mode: "checking" | "guest", status: State["status"]) {
  epoch++;
  confirmed = null;
  queue = [];
  conflict = false;
  publish({ mode, status, userId: null, snapshot: null, pending: 0 });
}

function show(status: State["status"]) {
  if (!confirmed || !state.userId) return;
  publish({
    ...state,
    status,
    snapshot: queue.reduce(projectPatch, confirmed),
    pending: queue.length,
  });
}

async function request(userId?: string, patch?: SyncPatch): Promise<SyncReply> {
  try {
    const res = await fetch("/api/learning", {
      cache: "no-store",
      credentials: "same-origin",
      signal: AbortSignal.timeout(15000),
      ...(patch
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, patch }),
          }
        : {}),
    });
    const data = await res.json();
    if (data.kind === "guest" || data.kind === "identity-changed") return { kind: data.kind };
    if ((data.kind === "account" || data.kind === "conflict") && isUuid(data.userId)) {
      const snapshot = parseSyncSnapshot(data.snapshot);
      if (snapshot) return { kind: data.kind, userId: data.userId, snapshot };
    }
  } catch {
    // Network failures leave pending account operations in memory for retry.
  }
  return { kind: "unavailable" };
}

function verifiedIdentity(userId: string | null) {
  const previous = lastVerifiedIdentity;
  lastVerifiedIdentity = userId;
  if (previous === undefined || previous === userId) return;
  try {
    localStorage.setItem("fem-auth-change", crypto.randomUUID());
  } catch {
    // Storage may be unavailable. Focus and navigation still revalidate identity.
  }
}

export async function syncLearning(revalidateAfterFlight = false) {
  if (running) {
    if (revalidateAfterFlight || runningEpoch !== epoch) rerun = true;
    return;
  }
  running = true;
  const currentEpoch = epoch;
  runningEpoch = currentEpoch;
  try {
    const result = await request();
    if (currentEpoch !== epoch) return;
    if (result.kind === "unavailable") {
      if (state.mode === "account") show(navigator.onLine ? "error" : "offline");
      else if (state.mode !== "guest") publish({ ...initial, status: "error" });
      return;
    }
    if (result.kind === "guest" || result.kind === "identity-changed") {
      verifiedIdentity(null);
      clear("guest", "local");
      return;
    }
    if (state.userId !== result.userId) {
      queue = [];
      conflict = false;
    }
    verifiedIdentity(result.userId);
    confirmed = result.snapshot;
    publish({
      mode: "account",
      status: "synced",
      userId: result.userId,
      snapshot: confirmed,
      pending: queue.length,
    });
    while (queue.length) {
      show("saving");
      const patch = queue[0];
      const response = await request(result.userId, patch);
      if (currentEpoch !== epoch) return;
      if (
        response.kind === "guest" ||
        response.kind === "identity-changed" ||
        ((response.kind === "account" || response.kind === "conflict") &&
          response.userId !== result.userId)
      ) {
        clear("checking", "checking");
        return;
      }
      if (response.kind === "unavailable") {
        show(navigator.onLine ? "error" : "offline");
        return;
      }
      confirmed = response.snapshot;
      queue.shift();
      if (response.kind === "conflict") conflict = true;
    }
    show(conflict ? "conflict" : "synced");
  } finally {
    running = false;
    if (rerun) {
      rerun = false;
      void syncLearning();
    }
  }
}

export function enqueueLearning(patch: Omit<SyncPatch, "id">) {
  if (state.mode !== "account" || !confirmed || queue.length >= 1000) return false;
  queue.push({ ...patch, id: crypto.randomUUID() });
  conflict = false;
  show("saving");
  void syncLearning();
  return true;
}

export function useLearningSync() {
  return useSyncExternalStore(subscribe, get, server);
}

export const learningSync = {
  get,
  subscribe,
  retry: syncLearning,
  forget() {
    rerun = false;
    clear("checking", "checking");
  },
  guest() {
    rerun = false;
    clear("guest", "local");
  },
  busy() {
    return running;
  },
};
