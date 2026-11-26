"use client";

import Link from "next/link";
import { useState } from "react";
import { CodeEditor } from "./code-editor";
import { usePreview } from "./use-preview";
import { challengeCode, referenceSolution } from "@/lib/preview-runner";
import { learningProgress } from "@/lib/learning-progress";

export function CodingChallenge() {
  const [code, setCode] = useState(challengeCode);
  const preview = usePreview("test", learningProgress.passLab);
  return (
    <div className="core-lab-grid" id="arrays">
      <article className="core-panel core-challenge">
        <div className="core-row core-between core-wrap">
          <span className="eyebrow !text-primary">Challenge 018</span>
          <span className="core-tag core-green">Easy · Arrays</span>
        </div>
        <h2>Remove duplicates</h2>
        <p>
          Implement <code>removeDuplicates(arr)</code> so it returns an array containing unique
          values in their original insertion order. Do not mutate the input array.
        </p>
        <div className="core-sample">
          Input: [1, 2, 2, 3]
          <br />
          Output: [1, 2, 3]
        </div>
        <div className="core-sample">
          Input: [&quot;a&quot;, &quot;b&quot;, &quot;a&quot;]
          <br />
          Output: [&quot;a&quot;, &quot;b&quot;]
        </div>
        <details>
          <summary>Hint 01 · Think about uniqueness</summary>
          <p>Which built-in data structure stores unique values and preserves insertion order?</p>
        </details>
        <details>
          <summary>Hint 02 · Edge cases</summary>
          <p>
            Try an empty array, repeated values and a mixture of strings and numbers. Keep the input
            unchanged.
          </p>
        </details>
        <details>
          <summary>Reveal a reference solution</summary>
          <pre className="my-3">{referenceSolution}</pre>
          <p>
            Expected O(n) time on typical Set implementations, with O(n) extra space. For objects,
            Set deduplicates by identity, not deep value equality.
          </p>
          <button
            type="button"
            className="fem-action core-smallbtn mt-3"
            onClick={() => {
              setCode(referenceSolution);
              preview.reset();
            }}
          >
            Load into editor
          </button>
        </details>
        <Link href="/learn#closures" className="core-small text-primary">
          ← Return to sample lesson
        </Link>
      </article>
      <CodeEditor
        mode="test"
        code={code}
        onChange={setCode}
        running={preview.running}
        result={preview.result}
        onRun={() => void preview.run(code)}
        onReset={() => {
          setCode(challengeCode);
          preview.reset();
        }}
      />
    </div>
  );
}
