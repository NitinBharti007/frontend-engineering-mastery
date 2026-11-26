"use client";

import Link from "next/link";
import { useState } from "react";
import { CodeEditor } from "./code-editor";
import { usePreview } from "./use-preview";
import { challengeModes, challengeSpecs, type ChallengeMode } from "@/lib/practice-model";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

export function PracticeChallenge({ mode }: { mode: ChallengeMode }) {
  const challenge = challengeSpecs[mode];
  const [code, setCode] = useState(challenge.starter);
  const progress = useLearningProgress();
  const preview = usePreview(mode, () => learningProgress.completeActivity(challenge.id));
  const completed = progress.activities.includes(challenge.id);
  return (
    <div className="core-lab-grid learning-challenge-grid">
      <article className="core-panel core-challenge">
        <div className="core-row core-between core-wrap">
          <span className="eyebrow !text-primary">Challenge {challenge.number}</span>
          <span className="core-tag core-green">{challenge.difficulty}</span>
        </div>
        <h2>{challenge.title}</h2>
        <p>
          <code>{challenge.signature}</code> — {challenge.description}
        </p>
        {challenge.cases.slice(0, 2).map(({ name, input, expected }) => (
          <div className="core-sample" key={name}>
            Input: {JSON.stringify(input)}
            <br />
            Output: {JSON.stringify(expected)}
          </div>
        ))}
        {challenge.hints.map((hint, i) => (
          <details key={hint}>
            <summary>Hint {String(i + 1).padStart(2, "0")}</summary>
            <p>{hint}</p>
          </details>
        ))}
        <details>
          <summary>Reveal a reference solution</summary>
          <pre className="my-3">{challenge.solution}</pre>
          <p>{challenge.explanation}</p>
          <button
            type="button"
            className="fem-action core-smallbtn mt-3"
            onClick={() => {
              setCode(challenge.solution);
              preview.reset();
            }}
          >
            Load into editor
          </button>
        </details>
        <span className={"core-tag" + (completed ? " core-green" : "")}>
          {completed ? "Previously passed" : "Not yet passed"}
        </span>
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

export function CodingChallenge() {
  const [mode, setMode] = useState<ChallengeMode>("test");
  const progress = useLearningProgress();
  return (
    <section id="arrays" className="learning-practice">
      <div className="core-row core-between core-wrap">
        <strong>Choose a challenge</strong>
        <span className="core-small core-muted">
          {
            challengeModes.filter((item) => progress.activities.includes(challengeSpecs[item].id))
              .length
          }
          /{challengeModes.length} passed
        </span>
      </div>
      <div className="learning-challenge-picker" role="group" aria-label="Coding challenges">
        {challengeModes.map((item) => (
          <button
            key={item}
            type="button"
            className="core-panel learning-challenge-option"
            aria-pressed={item === mode}
            onClick={() => setMode(item)}
          >
            <span className="eyebrow">Challenge {challengeSpecs[item].number}</span>
            <strong>{challengeSpecs[item].title}</strong>
            <span className="core-small core-muted">
              {progress.activities.includes(challengeSpecs[item].id)
                ? "Passed"
                : challengeSpecs[item].difficulty}
            </span>
          </button>
        ))}
      </div>
      <PracticeChallenge key={mode} mode={mode} />
      <Link href="/learn#closures" className="core-small text-primary">
        ← Return to sample lesson
      </Link>
    </section>
  );
}
