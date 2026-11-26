"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Check } from "lucide-react";
import { chapters, chapterHref, volumes } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";
import { useLearningProgress } from "@/lib/learning-progress";

export function ChapterIndex() {
  const progress = useLearningProgress();
  return (
    <div className="mdx-index">
      <div className="core-row core-between core-wrap">
        <span className="core-tag core-green">{chapters.length} published chapters</span>
        <span className="core-small core-muted">
          {chapters.filter((c) => progress.chapters.includes(c.id)).length}/{chapters.length}{" "}
          complete · 8 volumes
        </span>
      </div>
      {chapters.map((chapter) => (
        <Link key={chapter.id} href={chapterHref(chapter)} className="core-panel mdx-chapter-card">
          <span className="core-phase-icon">
            <BookOpen size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="eyebrow">
              {chapter.id} / {modules[chapter.moduleId - 1].title}
            </p>
            <h3>{chapter.title}</h3>
            <p className="core-small core-muted">{chapter.minutes} min · beginner</p>
          </div>
          {progress.chapters.includes(chapter.id) ? (
            <Check size={19} className="text-success shrink-0" aria-label="Completed" />
          ) : (
            <ArrowRight size={19} className="text-primary shrink-0" aria-hidden="true" />
          )}
        </Link>
      ))}
      <details className="core-panel mdx-volume-list">
        <summary>Explore all eight volumes and twenty modules</summary>
        {volumes.map((volume) => (
          <div key={volume.id}>
            <h3>
              {String(volume.id).padStart(2, "0")} / {volume.title}
            </h3>
            {volume.moduleIds.map((id) => (
              <Link key={id} href={"/roadmap#module-" + String(id).padStart(2, "0")}>
                {modules[id - 1].title} →
              </Link>
            ))}
          </div>
        ))}
      </details>
    </div>
  );
}
