"use client";

import { useState } from "react";
import { CodeEditor } from "./code-editor";
import { usePreview } from "./use-preview";

export function CodePlayground({
  initialCode,
  filename = "example.js",
  title = "Try it yourself",
}: {
  initialCode: string;
  filename?: string;
  title?: string;
}) {
  const [code, setCode] = useState(initialCode);
  const preview = usePreview("lesson");

  return (
    <section className="learning-experiment" aria-label={title}>
      <div className="core-row core-between core-wrap">
        <strong>{title}</strong>
        <span className="core-tag core-green">Local JavaScript</span>
      </div>
      <CodeEditor
        mode="lesson"
        filename={filename}
        code={code}
        onChange={(value) => {
          setCode(value);
          preview.reset();
        }}
        result={preview.result}
        running={preview.running}
        onRun={() => void preview.run(code)}
        onStop={preview.stop}
        onReset={() => {
          setCode(initialCode);
          preview.reset();
        }}
      />
      <p className="core-small core-muted">
        Synchronous JavaScript in an isolated browser worker. No DOM, network or server access is
        intended. Results are local practice, not a secure assessment.
      </p>
    </section>
  );
}
