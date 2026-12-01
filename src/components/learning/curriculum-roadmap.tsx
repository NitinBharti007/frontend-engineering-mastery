"use client";

import Link from "next/link";
import { Check, Circle } from "lucide-react";
import { PhaseIcon } from "./core-ui";
import { formatNumber, phases } from "@/lib/core-data";
import { chaptersForModule, chapterHref } from "@/lib/curriculum";
import { modules, moduleAnchor } from "@/lib/navigation";
import { setLearningTrack, useLearningTrack } from "@/lib/learning-track";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

const tracks = [
  {
    id: "intensive",
    label: "01 / Intensive",
    title: "30 days · Start anytime",
    detail: "5–6 hours/day · 150–180 study hours",
  },
  {
    id: "standard",
    label: "02 / Standard",
    title: "28 weeks · Learn at your pace",
    detail: "1–2 hours/day · Employee onboarding",
  },
] as const;

export function CurriculumRoadmap() {
  const track = useLearningTrack();
  const progress = useLearningProgress();
  return (
    <>
      <div className="core-track-switch" role="group" aria-label="Study track">
        {tracks.map((item) => (
          <button
            key={item.id}
            type="button"
            className="core-track-option"
            aria-pressed={track === item.id}
            onClick={() => setLearningTrack(item.id)}
          >
            <span className="eyebrow !text-primary">{item.label}</span>
            <strong>{item.title}</strong>
            <span>{item.detail}</span>
          </button>
        ))}
      </div>
      <div className="core-row core-between core-wrap mb-3.5">
        <span className="core-small core-muted">
          Module checklist · mark a module complete to record self-reported progress.
        </span>
        <span className="core-tag core-green" role="status">
          {progress.modules.length}/20 complete
        </span>
      </div>
      {phases.map((phase, i) => (
        <section key={phase.name} id={"phase-" + (i + 1)} className="core-panel core-roadmap-phase">
          <div className="core-phase-head">
            <PhaseIcon name={phase.icon} />
            <div className="min-w-0">
              <p className="eyebrow">Phase {formatNumber(i + 1)}</p>
              <h2>{phase.name}</h2>
            </div>
            <span className="core-date">{track === "standard" ? phase.weeks : phase.days}</span>
          </div>
          {phase.ids.map((id) => {
            const item = modules[id - 1];
            const complete = progress.modules.includes(id);
            const published = chaptersForModule(id);
            return (
              <article id={moduleAnchor(id)} className="core-module-row" key={id}>
                <span className="core-num">{formatNumber(id)}</span>
                <div className="min-w-0">
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                  {id === 19 && (
                    <p className="core-small core-muted">
                      {published.length} of 38 chapters published · {38 - published.length} planned
                    </p>
                  )}
                  {published.map((chapter) => (
                    <Link
                      className="core-small text-primary block mt-1"
                      key={chapter.id}
                      href={chapterHref(chapter)}
                    >
                      {chapter.id} · {chapter.title} →
                    </Link>
                  ))}
                  {id === 5 && (
                    <Link className="core-small text-primary" href="/learn#closures">
                      Preview closures lesson →
                    </Link>
                  )}
                </div>
                {id === 5 ? (
                  <Link
                    href="/learn#closures"
                    className="fem-action core-smallbtn core-module-open"
                  >
                    Sample lesson
                  </Link>
                ) : (
                  <span className={"core-tag" + (complete ? " core-green" : "")}>
                    {complete
                      ? "Complete"
                      : published.length > 0
                        ? published.length + " chapters"
                        : "Planned"}
                  </span>
                )}
                <button
                  type="button"
                  className="core-mark-module"
                  aria-pressed={complete}
                  aria-label={(complete ? "Undo completion of " : "Mark complete: ") + item.title}
                  onClick={() => learningProgress.toggleModule(id)}
                >
                  {complete ? (
                    <Check size={17} aria-hidden="true" />
                  ) : (
                    <Circle size={16} aria-hidden="true" />
                  )}
                </button>
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}
