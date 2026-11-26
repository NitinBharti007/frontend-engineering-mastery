"use client";

import { Check } from "lucide-react";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

export function ChapterCompletion({ id }: { id: string }) {
  const progress = useLearningProgress();
  const complete = progress.chapters.includes(id);
  return (
    <button
      type="button"
      className="fem-action"
      aria-pressed={complete}
      onClick={() => learningProgress.toggleChapter(id)}
    >
      <Check size={17} aria-hidden="true" />
      {complete ? "Chapter completed" : "Mark chapter complete"}
    </button>
  );
}
