"use client";

import { useSyncExternalStore } from "react";
import { learningSync, enqueueLearning } from "./learning-sync";

export type LearningTrack = "intensive" | "standard";
const key = "fem-learning-track";
const event = "fem-learning-track-change";
let fallback: LearningTrack = "intensive";
let sessionOnly = false;
const isTrack = (value: string | null): value is LearningTrack =>
  value === "intensive" || value === "standard";

function subscribe(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === key || e.key === null) notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(event, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(event, notify);
  };
}

function getSnapshot(): LearningTrack {
  const scope = learningSync.get();
  if (scope.mode === "account") return scope.snapshot?.track ?? "intensive";
  if (scope.mode === "checking") return "intensive";
  if (sessionOnly) return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return isTrack(value) ? value : "intensive";
  } catch {
    return fallback;
  }
}

function getServerSnapshot(): LearningTrack {
  return "intensive";
}

export function setLearningTrack(track: LearningTrack) {
  const scope = learningSync.get();
  if (scope.mode === "account") {
    enqueueLearning({ add: [], remove: [], track });
    return;
  }
  if (scope.mode !== "guest") return;
  fallback = track;
  try {
    window.localStorage.setItem(key, track);
    sessionOnly = false;
  } catch {
    sessionOnly = true;
  }
  window.dispatchEvent(new Event(event));
}

export function useLearningTrack() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
