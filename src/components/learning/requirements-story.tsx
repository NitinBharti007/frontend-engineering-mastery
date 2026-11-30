"use client";

import { useState } from "react";
import { StoryBeat } from "./learning-story";

const questions = [
  {
    label: "What should the shop do?",
    quote: "I want to search, see prices and open a product.",
    answer: "Functional requirements",
    detail: "These describe what Asha can do. Start with search, results and product details.",
  },
  {
    label: "What makes the experience good?",
    quote: "I use a slow phone. Don't leave me staring at a blank screen.",
    answer: "Non-functional requirements",
    detail: "Set measurable targets for speed and usability, including loading and failure states.",
  },
  {
    label: "What limits our design?",
    quote: "I should only see public product details, not private shop records.",
    answer: "Constraints",
    detail: "Privacy limits the data we can send. The backend must enforce access rules.",
  },
];

export function RequirementsStory() {
  const [selected, setSelected] = useState(0);
  const item = questions[selected];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Requirements conversation">
      <strong>You're the engineer. Ask Asha a question.</strong>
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
        <StoryBeat person="ravi" pose="think" quote={item.answer}>
          <p>{item.detail}</p>
        </StoryBeat>
      </div>
    </section>
  );
}
