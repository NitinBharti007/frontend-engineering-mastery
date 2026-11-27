"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { phases } from "@/lib/core-data";
import { modules } from "@/lib/navigation";
import { chapters } from "@/lib/curriculum";
import { assessmentIds, challengeModes, challengeSpecs } from "@/lib/practice-model";
import { useLearningTrack } from "@/lib/learning-track";
import { SyncStatus } from "./learning-sync-status";
import { useLearningSync } from "@/lib/learning-sync";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

export function ProgressDashboard() {
  const sync = useLearningSync();
  const track = useLearningTrack();
  const progress = useLearningProgress();
  const count = progress.modules.length;
  const percent = count * 5;
  const chapterCount = chapters.filter(({ id }) => progress.chapters.includes(id)).length;
  const assessmentCount = assessmentIds.filter((id) => progress.activities.includes(id)).length;
  const challengeCount = challengeModes.filter((mode) =>
    progress.activities.includes(challengeSpecs[mode].id),
  ).length;
  const practice = [
    ["Published chapters", chapterCount + "/" + chapters.length, chapterCount === chapters.length],
    [
      "Knowledge checks & predictions",
      assessmentCount + "/" + assessmentIds.length,
      assessmentCount === assessmentIds.length,
    ],
    ["Sample lesson", progress.lesson ? "Completed" : "Not completed", progress.lesson],
    [
      "Coding challenges",
      challengeCount + "/" + challengeModes.length,
      challengeCount === challengeModes.length,
    ],
    ["Today's study tasks", progress.tasks.length + "/6", progress.tasks.length === 6],
    [
      "Interview questions reviewed",
      progress.reviewed.length + "/6",
      progress.reviewed.length === 6,
    ],
  ] as const;
  return (
    <div className="core-progress-grid">
      <div className="learning-sync-wide">
        <SyncStatus />
      </div>
      <section className="core-panel core-progress-summary">
        <svg role="img" aria-label={percent + "% of modules complete"} viewBox="0 0 124 124">
          <circle cx="62" cy="62" r="49" fill="none" stroke="var(--border)" strokeWidth="8" />
          <circle
            className="core-progress-ring"
            cx="62"
            cy="62"
            r="49"
            fill="none"
            stroke="var(--primary)"
            strokeDasharray="307.88"
            strokeDashoffset={307.88 * (1 - percent / 100)}
            strokeLinecap="round"
            strokeWidth="8"
            transform="rotate(-90 62 62)"
          />
          <text
            x="62"
            y="59"
            fill="var(--foreground)"
            fontSize="25"
            fontWeight="700"
            textAnchor="middle"
          >
            {percent}%
          </text>
          <text x="62" y="76" fill="var(--muted-foreground)" fontSize="10" textAnchor="middle">
            modules
          </text>
        </svg>
        <div className="min-w-0">
          <p className="eyebrow !text-primary">Curriculum progress</p>
          <h2>{count} of 20 complete</h2>
          <p>
            {track === "standard"
              ? "Standard study plan · 28 weeks"
              : "Intensive study plan · 30 days"}
          </p>
          <Link href="/roadmap" className="fem-action core-smallbtn mt-3">
            Open roadmap
          </Link>
        </div>
      </section>
      <section className="core-panel core-pad core-stack" aria-label="Practice progress">
        <p className="eyebrow">Practice progress</p>
        {practice.map(([label, value, done]) => (
          <div key={label} className="core-row core-between core-wrap">
            <strong>{label}</strong>
            <span className={"core-tag" + (done ? " core-green" : "")}>{value}</span>
          </div>
        ))}
      </section>
      <section className="core-panel core-phase-progress">
        <h2>Progress by phase</h2>
        <div className="core-stack">
          {phases.map((phase) => {
            const completed = phase.ids.filter((id) => progress.modules.includes(id)).length;
            return (
              <div key={phase.name} className="grid gap-2">
                <div className="core-row core-between">
                  <span>{phase.name}</span>
                  <span className="core-muted">
                    {completed}/{phase.ids.length}
                  </span>
                </div>
                <Progress value={(completed / phase.ids.length) * 100} label={phase.name} />
              </div>
            );
          })}
        </div>
      </section>
      <section className="core-panel core-history">
        <div className="core-row core-between core-wrap">
          <h2 className="text-[17px] font-semibold">Completed modules</h2>
          <button
            type="button"
            className="fem-action core-smallbtn"
            disabled={sync.mode === "checking" || sync.pending > 0}
            onClick={() => {
              if (
                window.confirm(
                  sync.mode === "account"
                    ? "Reset synced completion across devices? Your study track and attempt history will remain."
                    : "Reset guest progress on this device? Your theme and study track will remain.",
                )
              ) {
                learningProgress.reset();
              }
            }}
          >
            Reset progress
          </button>
        </div>
        <div className="mt-3">
          {count === 0 ? (
            <p className="core-small core-muted">
              No modules completed yet. Start with the roadmap.
            </p>
          ) : (
            progress.modules.map((id) => (
              <div key={id} className="core-entry">
                <Check className="shrink-0 text-success" size={17} aria-hidden="true" />
                <Link href={"/roadmap#module-" + String(id).padStart(2, "0")}>
                  {modules[id - 1].title}
                </Link>
                <small>Done</small>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
