"use client";

import { useState } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { CopyablePre } from "./copyable-pre";
import { CodeEditor } from "./code-editor";
import { usePreview } from "./use-preview";
import { challengeSpecs, type ChallengeMode } from "@/lib/practice-model";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

export function PracticeChallenge({ mode }: { mode: ChallengeMode }) {
  const challenge = challengeSpecs[mode];
  const [code, setCode] = useState(challenge.starter);
  const progress = useLearningProgress();
  const preview = usePreview(mode, () => learningProgress.completeActivity(challenge.id));
  const completed = progress.activities.includes(challenge.id);
  return (
    <div className="core-lab-grid learning-challenge-grid">
      <article className="core-challenge doc-challenge-description">
        <div className="doc-challenge-meta">
          <span>{challenge.difficulty}</span>
          <span className={completed ? "text-success" : ""}>
            {completed && <Check size={14} aria-hidden="true" />}
            {completed ? "Previously passed" : "Not yet passed"}
          </span>
        </div>
        <h3>{challenge.title}</h3>
        <p>{challenge.description}</p>
        <code className="doc-challenge-signature">{challenge.signature}</code>
        <section className="doc-challenge-examples" aria-label="Example inputs and outputs">
          <h4>Examples</h4>
          {challenge.cases.slice(0, 2).map(({ name, input, expected }, i) => (
            <div className="doc-challenge-example" key={name}>
              <p>
                Example {i + 1} · {name}
              </p>
              <dl>
                <div>
                  <dt>Input</dt>
                  <dd>{JSON.stringify(input)}</dd>
                </div>
                <div>
                  <dt>Output</dt>
                  <dd>{JSON.stringify(expected)}</dd>
                </div>
              </dl>
            </div>
          ))}
        </section>
        <div className="doc-challenge-help">
          {challenge.hints.map((hint, i) => (
            <details key={hint}>
              <summary>
                Hint {i + 1}
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <p>{hint}</p>
            </details>
          ))}
          <details>
            <summary>
              Reveal a reference solution
              <ChevronDown size={15} aria-hidden="true" />
            </summary>
            <CopyablePre title="Reference solution">
              <code>{challenge.solution}</code>
            </CopyablePre>
            <p>{challenge.explanation}</p>
            <button
              type="button"
              className="fem-action core-smallbtn mt-3"
              onClick={() => {
                setCode(challenge.solution);
                preview.reset();
              }}
            >
              Load into editor <ArrowRight size={14} aria-hidden="true" />
            </button>
          </details>
        </div>
      </article>
      <CodeEditor
        mode={mode}
        code={code}
        onChange={(value) => {
          setCode(value);
          preview.reset();
        }}
        running={preview.running}
        result={preview.result}
        onRun={() => void preview.run(code)}
        onStop={preview.stop}
        onReset={() => {
          setCode(challenge.starter);
          preview.reset();
        }}
      />
    </div>
  );
}

