"use client";

import { useState } from "react";
import { formatNumber, questions, topics } from "@/lib/core-data";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

export function InterviewQuestions() {
  const [topic, setTopic] = useState<(typeof topics)[number]>("All");
  const progress = useLearningProgress();
  const filtered = questions.filter((q) => topic === "All" || q.topic === topic);
  return (
    <>
      <div className="core-filters" role="group" aria-label="Filter interview questions">
        {topics.map((item) => (
          <button
            key={item}
            type="button"
            className="core-filter"
            aria-pressed={item === topic}
            onClick={() => setTopic(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {filtered.length} questions
      </p>
      <div className="core-qa-grid">
        {filtered.map((q) => {
          const reviewed = progress.reviewed.includes(q.id);
          return (
            <article key={q.id} className="core-panel core-qa">
              <div className="core-row core-between core-wrap">
                <span className="core-num">
                  Q{formatNumber(q.id)} / {q.topic}
                </span>
                <span className={"core-tag" + (q.level === "Senior scenario" ? " core-amber" : "")}>
                  {q.level}
                </span>
              </div>
              <h3>{q.q}</h3>
              <details>
                <summary>Reveal reference answer</summary>
                <p>{q.a}</p>
              </details>
              <div className="core-row">
                <button
                  className="fem-action core-smallbtn"
                  aria-pressed={reviewed}
                  type="button"
                  onClick={() => learningProgress.toggleReviewed(q.id)}
                >
                  {reviewed ? "Reviewed ✓" : "Mark reviewed"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
