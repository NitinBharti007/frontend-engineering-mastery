"use client";

import Link from "next/link";
import { ArrowRight, Check, Search } from "lucide-react";
import { useState } from "react";
import { chapters, chapterHref, chaptersForModule } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";
import { useLearningProgress } from "@/lib/learning-progress";

const publishedModules = modules.filter((module) => chaptersForModule(module.id).length > 0);

export function ChapterIndex() {
  const progress = useLearningProgress();
  const [query, setQuery] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matching = chapters.filter((chapter) =>
    terms.every((term) =>
      [chapter.id, chapter.title, modules[chapter.moduleId - 1].title]
        .join(" ")
        .toLowerCase()
        .includes(term),
    ),
  );
  const completed = chapters.filter((chapter) => progress.chapters.includes(chapter.id)).length;

  return (
    <section className="doc-library" aria-label="Published chapters">
      <div className="doc-library-summary">
        <span>{chapters.length} published chapters</span>
        <span>{completed} complete</span>
      </div>
      <div className="doc-library-search">
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          aria-label="Filter published chapters"
          placeholder="Find a chapter..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} className="doc-filter-clear">
            Clear
          </button>
        )}
      </div>
      <p className="doc-quiet-label" role="status">
        {matching.length} of {chapters.length} chapters shown
      </p>
      {publishedModules.map((module) => {
        const lessons = matching.filter((chapter) => chapter.moduleId === module.id);
        if (!lessons.length) return null;
        return (
          <section key={module.id} className="doc-library-module" aria-label={module.title}>
            <div className="doc-library-heading">
              <span className="doc-quiet-label">Module {String(module.id).padStart(2, "0")}</span>
              <h2>{module.title}</h2>
              <p>{module.description}</p>
            </div>
            <ul className="doc-chapter-list">
              {lessons.map((chapter) => {
                const done = progress.chapters.includes(chapter.id);
                return (
                  <li key={chapter.id}>
                    <Link href={chapterHref(chapter)} className="doc-chapter-row">
                      <span className="doc-chapter-id">{chapter.id}</span>
                      <span className="doc-chapter-name">
                        <strong>{chapter.title}</strong>
                        <span className="doc-quiet-label">{chapter.minutes} min</span>
                      </span>
                      {done ? (
                        <Check size={18} className="text-success shrink-0" aria-label="Completed" />
                      ) : (
                        <ArrowRight size={16} className="doc-link-arrow" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {!matching.length && (
        <p className="doc-empty">No matching chapters. Try a topic or chapter number.</p>
      )}
    </section>
  );
}
