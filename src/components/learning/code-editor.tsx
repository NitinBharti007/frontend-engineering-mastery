"use client";

import { Play, Check, X } from "lucide-react";
import type { PreviewMode, PreviewResult } from "@/lib/preview-runner";

export function CodeEditor({
  code,
  onChange,
  mode,
  running,
  result,
  onRun,
  onReset,
}: {
  code: string;
  onChange: (code: string) => void;
  mode: PreviewMode;
  running: boolean;
  result: PreviewResult | null;
  onRun: () => void;
  onReset: () => void;
}) {
  const lesson = mode === "lesson";
  const passed = result?.tests.filter((item) => item.pass).length ?? 0;
  const output = running
    ? "Running…"
    : (result?.error ??
      (result?.logs.length
        ? result.logs.join("\n")
        : result
          ? lesson
            ? "(No console output)"
            : passed === 5
              ? "All tests passed. Consider complexity and object identity."
              : "Review the failed cases and try again."
          : lesson
            ? "Ready to run."
            : "Write a solution and run the tests."));
  return (
    <section
      className="core-codebox"
      aria-label={lesson ? "Closure code experiment" : "Challenge editor"}
    >
      <div className="core-code-head">
        <strong>{lesson ? "counter.js" : "solution.js"} · editable</strong>
        <div className="core-row core-wrap gap-1.5">
          <button className="fem-action core-smallbtn" type="button" onClick={onReset}>
            Reset
          </button>
          <button
            className="fem-action core-smallbtn core-run"
            type="button"
            disabled={running}
            onClick={onRun}
          >
            <Play size={14} aria-hidden="true" />
            {running ? "Running…" : lesson ? "Run code" : "Run tests"}
          </button>
        </div>
      </div>
      <textarea
        className="core-editor"
        aria-label={
          lesson ? "Editable JavaScript counter example" : "JavaScript coding challenge editor"
        }
        value={code}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        maxLength={16000}
      />
      <div className="core-console">
        <div className="core-row core-between core-wrap">
          <small>{lesson ? "Console output" : "Test results · 5 cases"}</small>
          {!lesson && (
            <small role="status" className="core-test-summary">
              {running
                ? "Running"
                : result?.error
                  ? "Error"
                  : result
                    ? passed + "/5 passed"
                    : "Not run"}
            </small>
          )}
        </div>
        {!lesson && result && !result.error && (
          <div className="core-test-list">
            {result.tests.map((item) => (
              <div className={"core-test-row " + (item.pass ? "pass" : "fail")} key={item.name}>
                {item.pass ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <X size={16} aria-hidden="true" />
                )}
                <span>{item.name}</span>
                <span>{item.pass ? "PASS" : "FAIL"}</span>
              </div>
            ))}
          </div>
        )}
        <pre className={result?.error ? "error" : ""} aria-live="polite">
          {output}
        </pre>
      </div>
    </section>
  );
}
