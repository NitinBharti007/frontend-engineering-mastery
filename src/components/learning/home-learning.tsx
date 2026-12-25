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
    {
      title: "Web foundations",
      description: "Understand browsers, HTML, CSS, JavaScript, and the DOM.",
      ids: [1, 2, 3, 4, 5, 6, 7],
    },
    {
      title: "TypeScript and tooling",
      description: "Write safer code and learn everyday developer tools.",
      ids: [8, 9, 10],
    },
    {
      title: "React and modern apps",
      description: "Build interfaces with React, state management, and Next.js.",
      ids: [11, 12, 13, 14],
    },
    {
      title: "Quality and production",
      description: "Learn UI systems, testing, performance, and security.",
      ids: [15, 16, 17, 18],
    },
    {
      title: "System design",
      description: "Plan scalable frontend architecture and make informed trade-offs.",
      ids: [19],
    },
    {
      title: "Engineering growth",
      description: "Practice interviews, collaboration, and senior-level decisions.",
      ids: [20],
    },
  ];
  const percent = chapters.length ? Math.round((completed / chapters.length) * 100) : 0;

  return (
    <>
      <section className="doc-home-section" aria-labelledby="about-title">
        <div className="doc-section-heading">
          <h2 id="about-title">Learn the skills behind real frontend work</h2>
        </div>
        <p className="doc-overview-supporting">
          Start with how the web works, then learn to build interfaces, manage application data,
          test your work, and make sound architecture decisions. Each stage connects the concepts to
          situations you will face while building real applications.
        </p>
        <div className="doc-overview-benefits">
          <p>
            <strong>Understand</strong> concepts through plain-English explanations.
          </p>
          <p>
            <strong>Practice</strong> with examples, exercises, and design scenarios.
          </p>
          <p>
            <strong>Improve</strong> with revision, interview preparation, and saved progress.
          </p>
        </div>
      </section>
      <section className="doc-home-section" aria-labelledby="path-title">
        <div className="doc-section-heading">
          <h2 id="path-title">Explore the learning tracks</h2>
          <Link href="/roadmap">See all {modules.length} modules</Link>
        </div>
        <p className="doc-overview-supporting">
          Start with the basics, build modern applications, then learn how to make them reliable,
          secure, and ready for real users. The roadmap includes planned topics; the handbook
          contains the chapters published so far.
        </p>
        <ol className="doc-overview-pillars">
          {learningAreas.map((area, index) => {
            const firstModule = area.ids[0];
            const firstPublished = area.ids.flatMap((id) => chaptersForModule(id))[0];
            return (
              <li key={area.title}>
                <Link
                  href={
                    firstPublished
                      ? chapterHref(firstPublished)
                      : "/roadmap#module-" + String(firstModule).padStart(2, "0")
                  }
                  className="doc-overview-pillar"
                >
                  <span className="doc-overview-pillar-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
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
          <h2 id="continue-title">Your learning progress</h2>
          <Link href="/dashboard">View details</Link>
        </div>
        <div className="fem-landing-progress-layout">
          <div className="fem-landing-progress-summary">
            <p className="fem-landing-progress-value">{percent}%</p>
            <p className="fem-landing-progress-caption">
              {completed} of {chapters.length} chapters completed
            </p>
            <div
              className="doc-overview-progress"
              role="progressbar"
              aria-label="Learning progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <span style={{ width: percent + "%" }} />
            </div>
            <p className="fem-landing-progress-note">
              Your progress stays with you as you work through the handbook.
            </p>
          </div>
          {suggested ? (
            <div className="fem-landing-next">
              <p className="fem-landing-next-eyebrow">{next ? "Up next" : "Review a lesson"}</p>
              <h3>{suggested.title}</h3>
              <p className="doc-chapter-time">
                <Clock size={14} aria-hidden="true" /> {suggested.minutes} min read
              </p>
              <Link href={chapterHref(suggested)} className="fem-landing-next-link">
                {next ? "Open lesson" : "Review lesson"} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>
      </section>
      <section className="doc-home-section" aria-labelledby="explore-title">
        <div className="doc-section-heading">
          <h2 id="explore-title">Choose where to go next</h2>
        </div>
        <div className="doc-overview-links">
          <Link href="/learn" className="doc-overview-link">
            <BookOpen size={20} aria-hidden="true" />
            <span>
              <strong>Handbook</strong>
              <small>Read lessons and examples</small>
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/roadmap" className="doc-overview-link">
            <Map size={20} aria-hidden="true" />
            <span>
              <strong>Roadmap</strong>
              <small>See the full learning path</small>
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/interviews" className="doc-overview-link">
            <MessageSquareText size={20} aria-hidden="true" />
            <span>
              <strong>Interview practice</strong>
              <small>Test what you have learned</small>
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
      {completed === chapters.length && chapters.length > 0 ? (
        <p className="doc-overview-complete">
          <CheckCircle2 size={17} aria-hidden="true" /> You have completed every available chapter.
        </p>
      ) : null}
    </>
  );
}
