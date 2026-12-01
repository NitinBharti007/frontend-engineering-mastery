"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Check, Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { studyTasks } from "@/lib/core-data";
import { chapters, chapterHref, chaptersForModule } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";
import { useLearningTrack } from "@/lib/learning-track";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

const publishedModules = modules.filter((module) => chaptersForModule(module.id).length > 0);

export function HomeLearning() {
  const track = useLearningTrack();
  const progress = useLearningProgress();
  const next = chapters.find((chapter) => !progress.chapters.includes(chapter.id));
  const suggested = next ?? chapters[0];
  const completed = chapters.filter((chapter) => progress.chapters.includes(chapter.id)).length;

  return (
    <>
      <section className="doc-home-section" aria-labelledby="continue-title">
        <div className="doc-section-heading">
          <h2 id="continue-title">{next ? "Your next lesson" : "Review the handbook"}</h2>
          <Link href="/dashboard">View progress</Link>
        </div>
        <Link href={chapterHref(suggested)} className="doc-continue-link">
          <div className="doc-continue-icon">
            <BookOpen size={21} aria-hidden="true" />
          </div>
          <div className="doc-continue-body">
            <p className="doc-quiet-label">
              Chapter {suggested.id} · {modules[suggested.moduleId - 1].title}
            </p>
            <h3>{suggested.title}</h3>
            <p className="doc-chapter-time">
              <Clock size={13} aria-hidden="true" /> {suggested.minutes} min
            </p>
          </div>
          <ArrowRight className="doc-link-arrow" size={18} aria-hidden="true" />
        </Link>
        <div className="doc-home-progress">
          <span>{completed} of {chapters.length} published chapters complete</span>
          <Progress value={(completed / chapters.length) * 100} label="Handbook completion" />
        </div>
      </section>
      <section className="doc-home-section" aria-labelledby="topics-title">
        <div className="doc-section-heading">
          <h2 id="topics-title">Explore published topics</h2>
          <Link href="/learn">All chapters</Link>
        </div>
        <div className="doc-topic-grid">
          {publishedModules.map((module) => {
            const lessons = chaptersForModule(module.id);
            const done = lessons.filter((chapter) => progress.chapters.includes(chapter.id)).length;
            return (
              <Link key={module.id} href={chapterHref(lessons[0])} className="doc-topic-link">
                <div className="doc-topic-top">
                  <span className="doc-quiet-label">Module {String(module.id).padStart(2, "0")}</span>
                  <ArrowRight size={16} className="doc-link-arrow" aria-hidden="true" />
                </div>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
                <span className="doc-quiet-label">
                  {lessons.length} published · {done} complete
                </span>
              </Link>
            );
          })}
        </div>
      </section>
      <div className="doc-home-section">
        <section className="doc-today core-today" aria-labelledby="today-title">
          <div className="core-row core-between core-wrap">
            <h3 id="today-title">Today&apos;s study session</h3>
            <span className="doc-quiet-label">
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
    </>
  );
}
