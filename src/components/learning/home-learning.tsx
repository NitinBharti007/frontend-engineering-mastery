"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Check, ChevronDown, Clock, Globe, Layers } from "lucide-react";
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
      <section className="doc-home-section doc-next-section" aria-labelledby="continue-title">
        <div className="doc-section-heading">
          <h2 id="continue-title">{next ? "Your next lesson" : "Review the handbook"}</h2>
          <Link href="/dashboard">View progress</Link>
        </div>
        <div className="doc-next-lesson">
          <BookOpen className="doc-next-icon" size={22} strokeWidth={1.6} aria-hidden="true" />
          <div className="doc-continue-body">
            <p className="doc-quiet-label">
              Chapter {suggested.id} · {modules[suggested.moduleId - 1].title}
            </p>
            <h3>
              <Link href={chapterHref(suggested)} className="doc-inline-link doc-lesson-link">
                <span>{suggested.title}</span>
                <ArrowRight size={17} className="doc-link-arrow" aria-hidden="true" />
              </Link>
            </h3>
            <p className="doc-chapter-time">
              <Clock size={13} aria-hidden="true" /> {suggested.minutes} min
            </p>
          </div>
        </div>
        <p className="doc-home-progress">
          {completed} of {chapters.length} published chapters complete
        </p>
      </section>

      <section className="doc-home-section" aria-labelledby="topics-title">
        <div className="doc-section-heading">
          <h2 id="topics-title">Explore published topics</h2>
          <Link href="/learn">All chapters</Link>
        </div>
        <p className="doc-section-description">
          Choose a starting point. New lessons appear here as the handbook grows.
        </p>
        <ul className="doc-topic-list">
          {publishedModules.map((module) => {
            const lessons = chaptersForModule(module.id);
            const done = lessons.filter((chapter) => progress.chapters.includes(chapter.id)).length;
            const firstIncomplete =
              lessons.find((chapter) => !progress.chapters.includes(chapter.id)) ?? lessons[0];
            const Icon = module.id === 1 ? Globe : Layers;
            return (
              <li key={module.id} className="doc-topic-entry">
                <Icon size={21} strokeWidth={1.6} className="doc-topic-icon" aria-hidden="true" />
                <div className="doc-topic-body">
                  <p className="doc-quiet-label">
                    Module {String(module.id).padStart(2, "0")}
                  </p>
                  <h3>
                    <Link href={chapterHref(firstIncomplete)} className="doc-inline-link">
                      <span>{module.title}</span>
                      <ArrowRight size={15} className="doc-link-arrow" aria-hidden="true" />
                    </Link>
                  </h3>
                  <p>{module.description}</p>
                  <span className="doc-quiet-label">
                    {lessons.length} published · {done} complete
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="doc-home-section doc-practice-section" aria-labelledby="practice-title">
        <h2 id="practice-title">Learn by doing</h2>
        <p className="doc-section-description">
          Read a concept, predict what will happen, run an example, then explain the result in your
          own words. Practice matters more than simply checking off chapters.
        </p>
        <section aria-labelledby="today-title">
          <details className="doc-study-session">
            <summary>
              <span className="doc-study-heading">
                <span id="today-title">Today&apos;s study session</span>
                <span className="doc-quiet-label">
                  {track === "standard" ? "1h 50m plan" : "5.5h plan"} ·{" "}
                  {progress.tasks.length} of {studyTasks.length} tasks complete
                </span>
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="doc-study-tasks">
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
          </details>
          <span role="status" className="sr-only">
            {progress.tasks.length} of {studyTasks.length} tasks complete
          </span>
        </section>
      </section>
    </>
  );
}
