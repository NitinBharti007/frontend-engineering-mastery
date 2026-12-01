"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Globe,
  Layers,
  MessageSquareText,
  SquareTerminal,
} from "lucide-react";
import { studyTasks } from "@/lib/core-data";
import { chapters, chapterHref, chaptersForModule } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";
import { useLearningTrack } from "@/lib/learning-track";
import { learningProgress, useLearningProgress } from "@/lib/learning-progress";

const publishedModules = modules.filter((module) => chaptersForModule(module.id).length > 0);

function StudySession() {
  const track = useLearningTrack();
  const progress = useLearningProgress();
  const duration = track === "standard" ? "1h 50m" : "5.5h";
  const count = progress.tasks.length + " of " + studyTasks.length + " tasks complete";

  return (
    <section className="doc-study-region" aria-labelledby="today-title">
      <details className="doc-study-session">
        <summary>
          <CalendarDays size={18} className="doc-study-icon" aria-hidden="true" />
          <span className="doc-study-heading">
            <span id="today-title">Today&apos;s study session</span>
            <span className="doc-quiet-label">
              {duration} · {count}
            </span>
          </span>
          <ChevronDown size={16} className="doc-study-chevron" aria-hidden="true" />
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
        {count}
      </span>
    </section>
  );
}

export function HomeLearning() {
  const progress = useLearningProgress();
  const next = chapters.find((chapter) => !progress.chapters.includes(chapter.id));
  const suggested = next ?? chapters[0];
  const completed = chapters.filter((chapter) => progress.chapters.includes(chapter.id)).length;
  const summary = completed + " of " + chapters.length + " published chapters complete";

  return (
    <>
      <section className="doc-home-section doc-next-section" aria-labelledby="continue-title">
        <div className="doc-section-heading">
          <h2 id="continue-title">{next ? "Your next lesson" : "Review the handbook"}</h2>
          <Link href="/dashboard">View progress</Link>
        </div>
        <div className="doc-next-lesson">
          <BookOpen className="doc-next-icon" size={21} strokeWidth={1.7} aria-hidden="true" />
          <div className="doc-continue-body">
            <h3>
              <Link href={chapterHref(suggested)} className="doc-inline-link doc-lesson-link">
                <span>{suggested.title}</span>
                <ArrowRight size={16} className="doc-link-arrow" aria-hidden="true" />
              </Link>
            </h3>
            <p className="doc-chapter-time">
              <Clock size={13} aria-hidden="true" /> {suggested.minutes} min · Chapter{" "}
              {suggested.id}
            </p>
          </div>
          <p className="doc-home-progress">{summary}</p>
        </div>
      </section>

      <section className="doc-home-section" aria-labelledby="topics-title">
        <div className="doc-section-heading">
          <h2 id="topics-title">Browse the handbook</h2>
          <Link href="/learn">All chapters</Link>
        </div>
        <ul className="doc-topic-list">
          {publishedModules.map((module) => {
            const lessons = chaptersForModule(module.id);
            const firstIncomplete =
              lessons.find((chapter) => !progress.chapters.includes(chapter.id)) ?? lessons[0];
            const Icon = module.id === 1 ? Globe : Layers;
            return (
              <li key={module.id} className="doc-topic-entry">
                <Link href={chapterHref(firstIncomplete)} className="doc-topic-link">
                  <Icon size={23} strokeWidth={1.6} className="doc-topic-icon" aria-hidden="true" />
                  <div className="doc-topic-body">
                    <h3>{module.title}</h3>
                    <p>{module.description}</p>
                    <span className="doc-quiet-label">{lessons.length} chapters</span>
                  </div>
                  <ArrowRight size={16} className="doc-link-arrow" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="doc-home-section doc-practice-section" aria-labelledby="practice-title">
        <h2 id="practice-title">Put it into practice</h2>
        <div className="doc-practice-links">
          <Link href="/playground" className="doc-practice-link">
            <SquareTerminal size={19} strokeWidth={1.7} aria-hidden="true" />
            <span>
              <strong>Coding playground</strong>
              <small>Run examples and solve challenges.</small>
            </span>
            <ArrowRight size={15} className="doc-link-arrow" aria-hidden="true" />
          </Link>
          <Link href="/interviews" className="doc-practice-link">
            <MessageSquareText size={19} strokeWidth={1.7} aria-hidden="true" />
            <span>
              <strong>Interview preparation</strong>
              <small>Explain concepts and trade-offs.</small>
            </span>
            <ArrowRight size={15} className="doc-link-arrow" aria-hidden="true" />
          </Link>
        </div>
        <StudySession />
      </section>
    </>
  );
}
