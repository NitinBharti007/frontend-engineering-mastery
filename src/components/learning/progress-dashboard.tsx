"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { phases, studyTasks, questions } from "@/lib/core-data";
import { modules, moduleAnchor } from "@/lib/navigation";
import { chapters, chapterHref } from "@/lib/curriculum";
import { assessmentIds, challengeModes, challengeSpecs } from "@/lib/practice-model";
import { useLearningTrack } from "@/lib/learning-track";
import { SyncStatus } from "./learning-sync-status";
import { useLearningSync } from "@/lib/learning-sync";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

export function ProgressDashboard() {
  const sync = useLearningSync();
  const track = useLearningTrack();
  const progress = useLearningProgress();
  const completedModules = modules.filter(({ id }) => progress.modules.includes(id));
  const count = completedModules.length;
  const percent = (count / modules.length) * 100;
  const chapterCount = chapters.filter(({ id }) => progress.chapters.includes(id)).length;
  const next = chapters.find(({ id }) => !progress.chapters.includes(id));
  const assessmentCount = assessmentIds.filter((id) => progress.activities.includes(id)).length;
  const challengeCount = challengeModes.filter((mode) =>
    progress.activities.includes(challengeSpecs[mode].id),
  ).length;
  const practice = [
    ["Published chapters", chapterCount, chapters.length, "/learn"],
    ["Knowledge checks & predictions", assessmentCount, assessmentIds.length, "/learn"],
    ["Today's study tasks", progress.tasks.length, studyTasks.length, "/"],
    ["Interview questions reviewed", progress.reviewed.length, questions.length, "/interviews"],
  ] as const;

  function reset() {
    if (
      window.confirm(
        sync.mode === "account"
          ? "Reset synced completion across devices? Your study track and attempt history will remain."
          : "Reset guest progress on this device? Your theme and study track will remain.",
      )
    ) {
      learningProgress.reset();
    }
  }

  return (
    <div className="doc-progress-page">
      <section className="doc-progress-overall" aria-label="Curriculum progress">
        <div className="doc-section-heading">
          <h2>
            {count} of {modules.length} complete
          </h2>
          <span className="doc-progress-percent">{Math.round(percent)}%</span>
        </div>
        <Progress value={percent} label="Curriculum modules complete" />
        <div className="doc-progress-meta">
          <span>
            {track === "standard"
              ? "Standard study plan · 28 weeks"
              : "Intensive study plan · 30 days"}
          </span>
          <Link href="/roadmap">Open roadmap →</Link>
        </div>
        {next && (
          <p className="doc-progress-next">
            <span>Next lesson</span>
            <Link href={chapterHref(next)} className="doc-inline-link">
              <span>{next.title}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        )}
      </section>
      <div className="doc-progress-columns">
        <section className="doc-progress-section" aria-labelledby="phase-progress-title">
          <h2 id="phase-progress-title">Progress by phase</h2>
          <ul className="doc-phase-progress-list">
            {phases.map((phase, i) => {
              const completed = phase.ids.filter((id) => progress.modules.includes(id)).length;
              return (
                <li key={phase.name}>
                  <div className="doc-progress-row-label">
                    <Link href={"/roadmap#phase-" + (i + 1)}>{phase.name}</Link>
                    <span>
                      {completed}/{phase.ids.length}
                    </span>
                  </div>
                  <Progress value={(completed / phase.ids.length) * 100} label={phase.name} />
                </li>
              );
            })}
          </ul>
        </section>
        <section className="doc-progress-section" aria-label="Practice progress">
          <h2>Practice progress</h2>
          <dl className="doc-practice-progress">
            {practice.map(([label, done, total, href]) => (
              <div key={label}>
                <dt>
                  <Link href={href}>{label}</Link>
                </dt>
                <dd className={done === total ? "text-success" : ""}>
                  {done === total && <Check size={14} aria-hidden="true" />}
                  {done}/{total}
                </dd>
              </div>
            ))}
          </dl>
          {(progress.lesson || challengeCount > 0) && (
            <div className="doc-quiet-label">
              <p>Earlier JavaScript practice records</p>
              {progress.lesson && <p>Closure practice: completed.</p>}
              {challengeCount > 0 && (
                <p>
                  Array exercises: {challengeCount}/{challengeModes.length} passed.
                </p>
              )}
              <p>Your records are preserved for the relevant JavaScript chapters.</p>
            </div>
          )}
        </section>
      </div>
      <section className="doc-progress-section" aria-labelledby="history-title">
        <h2 id="history-title">Completed modules</h2>
        {count === 0 ? (
          <p className="doc-progress-empty">No modules completed yet. Start with the roadmap.</p>
        ) : (
          <ul className="doc-completed-modules">
            {completedModules.map(({ id, title }) => (
              <li key={id}>
                <Check className="text-success shrink-0" size={17} aria-hidden="true" />
                <Link href={"/roadmap#" + moduleAnchor(id)}>{title}</Link>
                <span>Complete</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="doc-progress-section doc-progress-sync" aria-labelledby="sync-title">
        <h2 id="sync-title">Storage and synchronization</h2>
        <SyncStatus />
      </section>
      <div className="doc-progress-reset">
        <p>Reset completion records without changing your study track or appearance.</p>
        <button
          type="button"
          className="doc-reset-button"
          disabled={sync.mode === "checking" || sync.pending > 0}
          onClick={reset}
        >
          Reset progress
        </button>
      </div>
    </div>
  );
}
