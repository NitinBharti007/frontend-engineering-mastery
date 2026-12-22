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
    detail: "1–2 hours/day · Employee onboarding",
  },
] as const;

export function CurriculumRoadmap() {
  const track = useLearningTrack();
  const progress = useLearningProgress();

  return (
    <div className="doc-roadmap">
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
      <nav className="doc-phase-index" aria-label="Curriculum phases">
        {phases.map((phase, i) => (
          <a href={"#phase-" + (i + 1)} key={phase.name}>
            <span>{formatNumber(i + 1)}</span>
            {phase.name}
          </a>
        ))}
      </nav>
      <div className="doc-section-heading doc-roadmap-heading">
        <h2>Curriculum</h2>
        <span className="doc-quiet-label" role="status">
          {progress.modules.length}/{modules.length} complete
        </span>
      </div>
      <p className="doc-roadmap-help">
        Mark modules complete to record your own progress. Chapter completion is tracked separately.
      </p>
      <div className="doc-roadmap-phases">
        {phases.map((phase, i) => {
          const phaseComplete = phase.ids.filter((id) => progress.modules.includes(id)).length;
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
                    progress.chapters.includes(chapter.id),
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
                              " of 38 chapters published · " +
                              (38 - published.length) +
                              " planned"
                            : published.length
                              ? published.length + " published chapters"
                              : "Planned"}
                          {published.length > 0 && " · " + chapterCount + " read"}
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
                                        {read}/{group.chapters.length} read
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
