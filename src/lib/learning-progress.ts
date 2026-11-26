"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  emptyProgress,
  localDay,
  normalizeProgress,
  recordActivity,
  toggleChapterId,
  toggleId,
} from "./progress-model";
import type { LearningProgress } from "./progress-model";

const key = "fem-learning-progress-v1";
const event = "fem-learning-progress-change";
const initial = JSON.stringify(emptyProgress());
let memory = initial;
let sessionOnly = false;

function getSnapshot(): string {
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
  memory = JSON.stringify(normalizeProgress(JSON.stringify(next), day));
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
  reset: () => update(() => emptyProgress(localDay(new Date()))),
};
