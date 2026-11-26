"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  emptyProgress,
  itemsProgress,
  progressDelta,
  progressItems,
  localDay,
  normalizeProgress,
  recordActivity,
  toggleChapterId,
  toggleId,
} from "./progress-model";
import { learningSync, enqueueLearning } from "./learning-sync";
import type { LearningProgress } from "./progress-model";

const key = "fem-learning-progress-v1";
const event = "fem-learning-progress-change";
const initial = JSON.stringify(emptyProgress());
let memory = initial;
let sessionOnly = false;

export function guestProgressSnapshot(): string {
  let raw = memory;
  if (!sessionOnly) {
    try {
      raw = window.localStorage.getItem(key) ?? initial;
    } catch {
      // Continue using the session snapshot when browser storage is blocked.
    }
  }
  return JSON.stringify(normalizeProgress(raw, localDay(new Date())));
}

function getSnapshot(): string {
  const state = learningSync.get();
  if (state.mode === "account" && state.snapshot)
    return JSON.stringify(itemsProgress(state.snapshot.items, localDay(new Date())));
  if (state.mode === "checking") return JSON.stringify(emptyProgress(localDay(new Date())));
  return guestProgressSnapshot();
}

function getServerSnapshot(): string {
  return initial;
}

function subscribe(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === key || e.key === null) notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(event, notify);
  window.addEventListener("focus", notify);
  const interval = window.setInterval(notify, 60_000);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(event, notify);
    window.removeEventListener("focus", notify);
    window.clearInterval(interval);
  };
}

export function useLearningProgress(): LearningProgress {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => JSON.parse(snapshot) as LearningProgress, [snapshot]);
}

function update(change: (current: LearningProgress) => LearningProgress) {
  const day = localDay(new Date());
  const next = change(normalizeProgress(getSnapshot(), day));
  const normalized = normalizeProgress(JSON.stringify(next), day);
  const scope = learningSync.get();
  if (scope.mode === "checking") return;
  if (scope.mode === "account") {
    const delta = progressDelta(normalizeProgress(getSnapshot(), day), normalized);
    if (delta.add.length || delta.remove.length) enqueueLearning(delta);
    return;
  }
  memory = JSON.stringify(normalized);
  try {
    window.localStorage.setItem(key, memory);
    sessionOnly = false;
  } catch {
    sessionOnly = true;
  }
  window.dispatchEvent(new Event(event));
}

export const learningProgress = {
  toggleChapter: (id: string) =>
    update((p) => ({ ...p, chapters: toggleChapterId(p.chapters, id) })),
  toggleModule: (id: number) => update((p) => ({ ...p, modules: toggleId(p.modules, id) })),
  toggleTask: (id: number) => update((p) => ({ ...p, tasks: toggleId(p.tasks, id) })),
  toggleLesson: () => update((p) => ({ ...p, lesson: !p.lesson })),
  completeActivity: (id: string) =>
    update((p) => ({ ...p, activities: recordActivity(p.activities, id) })),
  passLab: () => update((p) => ({ ...p, lab: true })),
  toggleReviewed: (id: number) => update((p) => ({ ...p, reviewed: toggleId(p.reviewed, id) })),
  recordAttempt: (activityId: string, passed: boolean) => {
    if (learningSync.get().mode === "account")
      enqueueLearning({ add: [], remove: [], attempt: { activityId, passed } });
    else if (passed)
      update((p) => ({ ...p, activities: recordActivity(p.activities, activityId) }));
  },
  importGuest: () =>
    enqueueLearning({
      add: progressItems(normalizeProgress(guestProgressSnapshot(), localDay(new Date()))),
      remove: [],
    }),
  reset: () => {
    const state = learningSync.get();
    if (state.mode === "account" && state.snapshot && state.pending === 0)
      enqueueLearning({ add: [], remove: [], resetRevision: state.snapshot.revision });
    else if (state.mode === "guest") update(() => emptyProgress(localDay(new Date())));
  },
};
