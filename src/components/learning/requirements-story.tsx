"use client";

import { useState } from "react";
import { StoryBeat, StoryProgress } from "./learning-story";

const questions = [
  {
    label: "What should the shop do?",
    quote: "I want to search, see prices and open a product.",
    answer: "Functional requirements",
    detail: "These describe what Asha can do. Start with search, results and product details.",
    example: "When she searches for keyboard, show matching products with a name and price.",
    decision: "Build a search form and a product-results view.",
  },
  {
    label: "What makes the experience good?",
    quote: "I use a slow phone. Don't leave me staring at a blank screen.",
    answer: "Non-functional requirements",
    detail: "Set measurable targets for speed and usability, including loading and failure states.",
    example:
      "At least 95 of every 100 eligible searches should show correct results within 1 second.",
    decision: "Measure readiness and show loading, error and retry states.",
  },
  {
    label: "What limits our design?",
    quote: "I should only see public product details, not private shop records.",
    answer: "Constraints",
    detail: "Privacy limits the data we can send. The backend must enforce access rules.",
    example: "Return product names and public prices, not internal supplier information.",
    decision: "Define an allowed response shape and enforce it on the server.",
  },
];

export function RequirementsStory() {
  const [selected, setSelected] = useState(0);
  const item = questions[selected];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Requirements conversation">
      <div className="story-mission">
        <span className="eyebrow">Mission 01 · Discover the problem</span>
        <strong>You&apos;re the engineer. Ask Asha a question.</strong>
        <p>Each answer becomes a concrete part of your design.</p>
      </div>
      <StoryProgress current={selected} labels={["What", "How well", "Limits"]} />
      <div className="story-question-list" role="group" aria-label="Questions to ask">
        {questions.map((question, index) => (
          <button
            key={question.label}
            type="button"
            className="fem-action core-smallbtn"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {question.label}
          </button>
        ))}
      </div>
      <div className="web-flow-detail" role="status">
        <StoryBeat person="asha" pose="explain" quote={item.quote} />
        <StoryBeat person="ravi" pose="explain" quote={item.answer}>
          <p>{item.detail}</p>
        </StoryBeat>
        <div className="story-insight">
          <span className="eyebrow">A real example</span>
          <p>{item.example}</p>
          <strong>Your design decision</strong>
          <p>{item.decision}</p>
        </div>
      </div>
    </section>
  );
}
