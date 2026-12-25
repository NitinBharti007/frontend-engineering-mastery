"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Clock, Map, MessageSquareText } from "lucide-react";
import { chapters, chapterHref, chaptersForModule } from "@/lib/curriculum";
import { useLearningProgress } from "@/lib/learning-progress";
import { modules } from "@/lib/navigation";

export function HomeLearning() {
  const progress = useLearningProgress();
  const completed = chapters.filter((chapter) => progress.chapters.includes(chapter.id)).length;
  const next = chapters.find((chapter) => !progress.chapters.includes(chapter.id));
  const suggested = next ?? chapters[0];
  const learningAreas = [
    { title: "Web foundations", description: "Understand browsers, HTML, CSS, JavaScript, and the DOM.", ids: [1, 2, 3, 4, 5, 6, 7] },
    { title: "TypeScript and tooling", description: "Write safer code and learn everyday developer tools.", ids: [8, 9, 10] },
    { title: "React and modern apps", description: "Build interfaces with React, state management, and Next.js.", ids: [11, 12, 13, 14] },
    { title: "Quality and production", description: "Learn UI systems, testing, performance, and security.", ids: [15, 16, 17, 18] },
    { title: "System design", description: "Plan scalable frontend architecture and make informed trade-offs.", ids: [19] },
    { title: "Engineering growth", description: "Practice interviews, collaboration, and senior-level decisions.", ids: [20] },
  ];
  const percent = chapters.length ? Math.round((completed / chapters.length) * 100) : 0;

  return (
    <>
      <section className="doc-home-section" aria-labelledby="about-title">
        <div className="doc-section-heading">
          <h2 id="about-title">Everything you need to grow as a frontend engineer</h2>
        </div>
        <p className="doc-overview-supporting">
          This is a structured handbook for learning frontend engineering, not just a collection
          of tutorials. Follow the roadmap at your own pace, read published chapters, try the
          interactive examples, and revisit topics as your skills grow.
        </p>
        <div className="doc-overview-benefits">
          <p><strong>Understand</strong> concepts through plain-English explanations.</p>
          <p><strong>Practice</strong> with examples, exercises, and design scenarios.</p>
          <p><strong>Improve</strong> with revision, interview preparation, and saved progress.</p>
        </div>
      </section>
      <section className="doc-home-section" aria-labelledby="path-title">
        <div className="doc-section-heading">
          <h2 id="path-title">From fundamentals to real-world engineering</h2>
          <Link href="/roadmap">See all {modules.length} modules</Link>
        </div>
        <p className="doc-overview-supporting">
          Start with the basics, build modern applications, then learn how to make them
          reliable, secure, and ready for real users. The roadmap includes planned topics;
          the handbook contains the chapters published so far.
        </p>
        <ol className="doc-overview-pillars">
          {learningAreas.map((area, index) => {
            const firstModule = area.ids[0];
            const firstPublished = area.ids.flatMap((id) => chaptersForModule(id))[0];
            return (
              <li key={area.title}>
                <Link
                  href={firstPublished ? chapterHref(firstPublished) : "/roadmap#module-" + String(firstModule).padStart(2, "0")}
                  className="doc-overview-pillar"
                >
                  <span className="doc-overview-pillar-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="doc-overview-area-text">
                    <strong>{area.title}</strong>
                    <small>{area.description}</small>
                  </span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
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
      <section className="doc-home-section" aria-labelledby="explore-title">
        <div className="doc-section-heading">
          <h2 id="explore-title">Ready to get started?</h2>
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
