"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PhaseIcon } from "./core-ui";
import { Progress } from "@/components/ui/progress";
import { formatNumber, phases, studyTasks } from "@/lib/core-data";
import { chapters, chapterHref } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";
import { useLearningTrack } from "@/lib/learning-track";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

export function HomeLearning() {
  const track = useLearningTrack();
  const progress = useLearningProgress();
  const nextChapter =
    chapters.find((chapter) => !progress.chapters.includes(chapter.id)) ?? chapters[0];
  return (
    <>
      <div className="core-section-title">
        <h2>Pick up where you left off</h2>
        <Link href="/roadmap">View full curriculum →</Link>
      </div>
      <div className="core-home-grid">
        <article className="core-panel core-continue">
          <div className="core-row core-between core-wrap">
            <p className="eyebrow !text-primary">Published chapter / Web foundations</p>
            <span className="core-number">{nextChapter.id}</span>
          </div>
          <h3>{nextChapter.title}</h3>
          <p className="core-small core-muted">
            Build your mental model of the web, then practice the underlying engineering concepts.
          </p>
          <div className="core-row core-wrap">
            <span className="core-tag">{nextChapter.minutes} min · published</span>
            <span className="core-tag core-amber">Beginner</span>
          </div>
          <div className="core-row core-between core-wrap">
            <Link
              href={chapterHref(nextChapter)}
              className="fem-action fem-action-primary core-smallbtn"
            >
              Open lesson <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <span className="core-small core-muted">
              {progress.chapters.includes(nextChapter.id) ? "Completed" : "Not completed"}
            </span>
          </div>
        </article>
        <section className="core-panel core-today" aria-labelledby="today-title">
          <div className="core-row core-between core-wrap">
            <h3 id="today-title">Today&apos;s study session</h3>
            <span className="core-tag core-green">
              {track === "standard" ? "1h 50m plan" : "5.5h plan"}
            </span>
          </div>
          <div>
            {studyTasks.map(([label, intensive, standard], id) => (
              <label key={label} className="core-checkrow">
                <span className="core-task-control">
                  <input
                    type="checkbox"
                    checked={progress.tasks.includes(id)}
                    onChange={() => learningProgress.toggleTask(id)}
                  />
                  <span className="core-task-check" aria-hidden="true">
                    <Check size={13} strokeWidth={2.8} />
                  </span>
                </span>
                <span className="core-task-label">{label}</span>
                <span>{track === "standard" ? standard : intensive}</span>
              </label>
            ))}
          </div>
          <Progress value={(progress.tasks.length / 6) * 100} label="Today's study tasks" />
          <span className="core-small core-muted" role="status">
            {progress.tasks.length} of 6 tasks complete
          </span>
        </section>
      </div>
      <div className="core-section-title">
        <h2>Explore the learning path</h2>
        <Link href="/roadmap">All 20 modules →</Link>
      </div>
      <div className="core-phase-grid">
        {phases.map((phase, i) => (
          <Link key={phase.name} href={"/roadmap#phase-" + (i + 1)} className="core-phase-card">
            <div className="core-row core-between">
              <PhaseIcon name={phase.icon} />
              <span className="eyebrow">{formatNumber(i + 1)}</span>
            </div>
            <h3>{phase.name}</h3>
            <p>
              {phase.ids.length} modules · {modules[phase.ids[0] - 1].title}
            </p>
            <div className="core-row core-between">
              <span className="core-small core-muted">
                Modules {formatNumber(phase.ids[0])}–{formatNumber(phase.ids[phase.ids.length - 1])}
              </span>
              <span className="text-primary" aria-hidden="true">
                →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
