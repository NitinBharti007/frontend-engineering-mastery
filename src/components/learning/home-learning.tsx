"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Clock, Map, MessageSquareText } from "lucide-react";
import { chapters, chapterHref, chaptersForModule } from "@/lib/curriculum";
import { useLearningProgress } from "@/lib/learning-progress";
import { groupedSystemDesignChapters } from "@/lib/system-design-groups";

export function HomeLearning() {
  const progress = useLearningProgress();
  const completed = chapters.filter((chapter) => progress.chapters.includes(chapter.id)).length;
  const next = chapters.find((chapter) => !progress.chapters.includes(chapter.id));
  const suggested = next ?? chapters[0];
  const pillars = groupedSystemDesignChapters(chaptersForModule(19));
  const percent = chapters.length ? Math.round((completed / chapters.length) * 100) : 0;

  return (
    <>
      <section className="doc-home-section doc-next-section" aria-labelledby="continue-title">
        <div className="doc-section-heading">
          <h2 id="continue-title">{next ? "Continue learning" : "Handbook completed"}</h2>
          <Link href="/dashboard">My progress</Link>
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
              <Clock size={13} aria-hidden="true" /> {suggested.minutes} min
            </p>
            <div
              className="doc-overview-progress"
              role="progressbar"
              aria-label="Published chapters completed"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <span style={{ width: percent + "%" }} />
            </div>
            <p className="doc-home-progress">
              {completed} of {chapters.length} published chapters completed ({percent}%)
            </p>
          </div>
        </div>
      </section>
      <section className="doc-home-section" aria-labelledby="pillars-title">
        <div className="doc-section-heading">
          <h2 id="pillars-title">Frontend system design: 12 pillars</h2>
          <Link href="/roadmap">Full roadmap</Link>
        </div>
        <p className="doc-overview-supporting">
          Build your skills from understanding requirements to designing reliable, production-ready applications.
        </p>
        <ol className="doc-overview-pillars">
          {pillars.map((pillar, index) => (
            <li key={pillar.id}>
              <Link href={pillar.chapters[0] ? chapterHref(pillar.chapters[0]) : "/roadmap#module-19"} className="doc-overview-pillar">
                <span className="doc-overview-pillar-number">{String(index + 1).padStart(2, "0")}</span>
                <span>{pillar.title.replace(/^\\d+ · /, "")}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="doc-home-section" aria-labelledby="explore-title">
        <div className="doc-section-heading">
          <h2 id="explore-title">Explore</h2>
        </div>
        <div className="doc-overview-links">
          <Link href="/learn" className="doc-overview-link">
            <BookOpen size={20} aria-hidden="true" />
            <span><strong>Handbook</strong><small>Browse published lessons</small></span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/roadmap" className="doc-overview-link">
            <Map size={20} aria-hidden="true" />
            <span><strong>Roadmap</strong><small>See the full learning path</small></span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/interviews" className="doc-overview-link">
            <MessageSquareText size={20} aria-hidden="true" />
            <span><strong>Interview practice</strong><small>Test what you have learned</small></span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
      {completed === chapters.length && chapters.length > 0 ? (
        <p className="doc-overview-complete"><CheckCircle2 size={17} aria-hidden="true" /> You have completed all published chapters.</p>
      ) : null}
    </>
  );
}
