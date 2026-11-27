"use client";

import { useEffect, useRef, useState } from "react";
import type { PreviewMode, PreviewResult } from "@/lib/preview-runner";
import { allTestsPassed, previewFailure } from "@/lib/practice-model";

export function usePreview(mode: PreviewMode, onPass?: () => void) {
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [running, setRunning] = useState(false);
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => active.current?.abort(), []);

  async function run(code: string) {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setResult(null);
    setRunning(true);
    let next: PreviewResult;
    try {
      const { runPreview } = await import("@/lib/preview-runner");
      next = await runPreview(code, mode, controller.signal);
    } catch {
      next = { logs: [], tests: [], error: "Preview unavailable in this browser." };
    }
    if (controller.signal.aborted || active.current !== controller) return;
    active.current = null;
    setRunning(false);
    setResult(next);
    if (allTestsPassed(next, mode)) {
      onPass?.();
    }
  }

  function reset() {
    active.current?.abort();
    active.current = null;
    setRunning(false);
    setResult(null);
  }

  function stop() {
    active.current?.abort();
    active.current = null;
    setRunning(false);
    setResult(previewFailure("Run stopped."));
  }

  return { result, running, run, reset, stop };
}
