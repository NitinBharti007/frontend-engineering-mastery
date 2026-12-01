"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { formatNumber, questions, topics } from "@/lib/core-data";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

export function InterviewQuestions() {
  const [topic, setTopic] = useState<(typeof topics)[number]>("All");
  const progress = useLearningProgress();
  const filtered = questions.filter((q) => topic === "All" || q.topic === topic);
  const reviewedCount = questions.filter((q) => progress.reviewed.includes(q.id)).length;

  return (
    <section className="doc-interview-list" aria-label="Interview questions">
      <div className="doc-interview-toolbar">
        <div
          className="core-filters doc-interview-filters"
          role="group"
          aria-label="Filter interview questions"
        >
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
        <span className="doc-quiet-label" role="status">
          {filtered.length} questions · {reviewedCount}/{questions.length} reviewed
        </span>
      </div>
      <ol className="doc-interview-questions">
        {filtered.map((q) => {
          const reviewed = progress.reviewed.includes(q.id);
          return (
            <li key={q.id} className="doc-interview-question">
              <span className="doc-question-number">{formatNumber(q.id)}</span>
              <article className="doc-question-body">
                <div className="doc-question-meta">
                  <span>
                    {q.topic} · {q.level}
                  </span>
                  {reviewed && (
                    <span className="text-success">
                      <Check size={13} aria-hidden="true" />
                      Reviewed
                    </span>
                  )}
                </div>
                <h2>{q.q}</h2>
                <div className="doc-question-actions">
                  <details className="doc-reference-answer">
                    <summary>
                      Reveal reference answer
                      <ChevronDown size={15} aria-hidden="true" />
                    </summary>
                    <p>{q.a}</p>
                  </details>
                  <button
                    className="doc-review-button"
                    aria-pressed={reviewed}
                    aria-label={(reviewed ? "Reviewed — undo review: " : "Mark reviewed: ") + q.q}
                    type="button"
                    onClick={() => learningProgress.toggleReviewed(q.id)}
                  >
                    <Check size={15} aria-hidden="true" />
                    {reviewed ? "Reviewed" : "Mark reviewed"}
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
