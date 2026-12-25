"use client";

import Link from "next/link";
import { ArrowRight, Check, Circle } from "lucide-react";
import { formatNumber, phases } from "@/lib/core-data";
import { chaptersForModule, chapterHref } from "@/lib/curriculum";
import { modules, moduleAnchor } from "@/lib/navigation";
import { groupedSystemDesignChapters } from "@/lib/system-design-groups";
import { setLearningTrack, useLearningTrack } from "@/lib/learning-track";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

const tracks = [
  {
    id: "intensive",
    label: "Intensive",
    title: "30 days · Start anytime",
    detail: "5–6 hours/day · 150–180 study hours",
  },
  {
    id: "standard",
    label: "Standard",
    title: "28 weeks · Learn at your pace",
    detail: "1–2 hours/day · Steady, flexible progress",
  },
] as const;

export function CurriculumRoadmap() {
  const track = useLearningTrack();
  const progress = useLearningProgress();
  const nextModule = modules.find((module) => !progress.modules.includes(module.id));
  const completedCount = progress.modules.length;
  const completedModuleIds = new Set(progress.modules);
  const completedChapterIds = new Set(progress.chapters);

  return (
    <div className="doc-roadmap">
      <section
        className="rounded-xl border border-border bg-card p-5 sm:p-6"
        aria-labelledby="roadmap-start-title"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 id="roadmap-start-title" className="text-lg font-semibold">
              Your learning journey
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Follow the phases from fundamentals to architecture. Open a lesson to learn, then
              mark a module complete when you feel confident with its topics.
            </p>
            <p className="mt-4 text-sm font-medium">
              {completedCount} of {modules.length} modules complete
            </p>
            <div
              className="mt-2 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Roadmap completion"
              aria-valuemin={0}
              aria-valuemax={modules.length}
              aria-valuenow={completedCount}
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: (completedCount / modules.length) * 100 + "%" }}
              />
            </div>
          </div>
          {nextModule ? (
            <a
              href={"#" + moduleAnchor(nextModule.id)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Continue with module {formatNumber(nextModule.id)}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          ) : (
            <Link href="/dashboard" className="doc-inline-link">
              Review your progress <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>
      <section className="doc-track-settings" aria-label="Study schedule">
        <div className="doc-track-switch" role="group" aria-label="Study track">
          {tracks.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={track === item.id}
              onClick={() => setLearningTrack(item.id)}
            >
              <span>{item.label}</span>
              <small>{item.title}</small>
              {track === item.id && <Check size={15} aria-hidden="true" />}
            </button>
          ))}
          <p className="doc-track-description">
            {tracks.find((item) => item.id === track)?.detail}
          </p>
        </div>
      </section>
      <nav className="doc-phase-index" aria-label="Jump to a learning phase">
        {phases.map((phase, i) => (
          <a href={"#phase-" + (i + 1)} key={phase.name}>
            <span>{formatNumber(i + 1)}</span>
            {phase.name}
          </a>
        ))}
      </nav>
      <div className="doc-section-heading doc-roadmap-heading">
        <h2>Learning phases</h2>
        <span className="doc-quiet-label" role="status">
          {completedCount}/{modules.length} complete
        </span>
      </div>
      <p className="doc-roadmap-help">
        Explore the lessons in each module. Use the checkmark to track modules you have finished.
      </p>
      <div className="doc-roadmap-phases">
        {phases.map((phase, i) => {
          const phaseComplete = phase.ids.filter((id) => completedModuleIds.has(id)).length;
          return (
            <section
              key={phase.name}
              id={"phase-" + (i + 1)}
              className="doc-roadmap-phase"
              aria-labelledby={"phase-title-" + (i + 1)}
            >
              <header className="doc-phase-header">
                <span className="doc-phase-number" aria-hidden="true">
                  {formatNumber(i + 1)}
                </span>
                <div className="doc-phase-title">
                  <h3 id={"phase-title-" + (i + 1)}>{phase.name}</h3>
                  <span className="doc-quiet-label">
                    {phaseComplete}/{phase.ids.length} modules complete
                  </span>
                </div>
                <span className="core-date">{track === "standard" ? phase.weeks : phase.days}</span>
              </header>
              <div className="doc-phase-modules">
                {phase.ids.map((id) => {
                  const item = modules[id - 1];
                  const complete = progress.modules.includes(id);
                  const published = chaptersForModule(id);
                  const chapterCount = published.filter((chapter) =>
                    completedChapterIds.has(chapter.id),
                  ).length;

                  return (
                    <article id={moduleAnchor(id)} className="doc-module-row" key={id}>
                      <span className="doc-module-number">{formatNumber(id)}</span>
                      <div className="doc-module-body">
                        <h4>{item.title}</h4>
                        <p>{item.description}</p>
                        <p className="doc-module-publication">
                          {id === 19
                            ? published.length +
                              " chapters available · " +
                              (38 - published.length) +
                              " upcoming"
                            : published.length
                              ? published.length + " chapters available"
                              : "Lessons coming soon"}
                          {published.length > 0 && " · " + chapterCount + " completed"}
                        </p>
                        {published.length > 0 &&
                          (id === 19 ? (
                            <div className="doc-module-topic-groups">
                              {groupedSystemDesignChapters(published).map((group) => {
                                if (group.chapters.length === 0) return null;
                                const read = group.chapters.filter((chapter) =>
                                  progress.chapters.includes(chapter.id),
                                ).length;
                                return (
                                  <details key={group.id} className="doc-module-topic">
                                    <summary>
                                      <span>{group.title}</span>
                                      <small>
                                        {read}/{group.chapters.length} completed
                                      </small>
                                    </summary>
                                    <ul className="doc-module-chapters">
                                      {group.chapters.map((chapter) => (
                                        <li key={chapter.id}>
                                          <Link href={chapterHref(chapter)}>
                                            <span>{chapter.id}</span>
                                            <span>{chapter.title}</span>
                                            {progress.chapters.includes(chapter.id) ? (
                                              <Check
                                                size={14}
                                                className="text-success"
                                                aria-label="Completed"
                                              />
                                            ) : (
                                              <ArrowRight size={14} aria-hidden="true" />
                                            )}
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  </details>
                                );
                              })}
                            </div>
                          ) : (
                            <ul className="doc-module-chapters">
                              {published.map((chapter) => (
                                <li key={chapter.id}>
                                  <Link href={chapterHref(chapter)}>
                                    <span>{chapter.id}</span>
                                    <span>{chapter.title}</span>
                                    {progress.chapters.includes(chapter.id) ? (
                                      <Check
                                        size={14}
                                        className="text-success"
                                        aria-label="Completed"
                                      />
                                    ) : (
                                      <ArrowRight size={14} aria-hidden="true" />
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ))}
                        {id === 5 && (
                          <Link className="doc-inline-link text-xs" href="/playground/closures">
                            Practice closures <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                      <button
                        type="button"
                        className="doc-module-toggle"
                        aria-pressed={complete}
                        aria-label={
                          (complete ? "Undo completion of " : "Mark complete: ") + item.title
                        }
                        onClick={() => learningProgress.toggleModule(id)}
                      >
                        {complete ? (
                          <Check size={18} aria-hidden="true" />
                        ) : (
                          <Circle size={17} aria-hidden="true" />
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
