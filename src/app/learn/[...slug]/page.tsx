import type { Metadata } from "next";
import { publicMetadata } from "@/lib/site-metadata";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { CoreFooter, CoreHeading } from "@/components/learning/core-ui";
import { ChapterCompletion } from "@/components/learning/chapter-completion";
import { handbookComponents } from "@/components/learning/mdx-components";
import { adjacentChapters, chapterHref } from "@/lib/curriculum";
import { handbook, publishedChapters } from "@/lib/handbook-source";
import { modules } from "@/lib/navigation";

type Props = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
  publishedChapters();
  return handbook.generateParams();
}

function findChapter(slug: string[]) {
  const page = handbook.getPage(slug);
  if (!page) notFound();
  const match = publishedChapters().find((item) => item.page.url === page.url);
  if (!match) notFound();
  return match;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = findChapter((await params).slug);
  return publicMetadata(
    page.url,
    page.data.title,
    page.data.description ?? "Frontend engineering handbook chapter.",
  );
}

export default function ChapterPage({ params }: Props) {
  return (
    <Suspense fallback={<ChapterLoading />}>
      <ChapterContent params={params} />
    </Suspense>
  );
}

function ChapterLoading() {
  return (
    <section className="core-panel core-pad core-stack" role="status" aria-live="polite">
      <p className="eyebrow !text-primary">Learning handbook</p>
      <p className="text-sm font-semibold">Loading chapter…</p>
      <p className="core-small core-muted">Preparing the lesson and its interactive examples.</p>
    </section>
  );
}

async function ChapterContent({ params }: Props) {
  const { chapter, page } = findChapter((await params).slug);
  const Body = page.data.body;
  const { previous, next } = adjacentChapters(chapter.id);
  const curriculumModule = modules[chapter.moduleId - 1];
  return (
    <>
      <nav className="fem-breadcrumb" aria-label="Breadcrumb">
        <Link href="/learn">Handbook</Link>
        <span aria-hidden="true">/</span>
        <Link href={"/roadmap#module-" + String(chapter.moduleId).padStart(2, "0")}>
          {curriculumModule.title}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{chapter.id}</span>
      </nav>
      <div className="core-lesson-layout mdx-layout">
        <article className="core-lesson-content">
          <CoreHeading
            eyebrow={"Chapter " + chapter.id + " / " + curriculumModule.title}
            title={page.data.title}
            description={page.data.description ?? ""}
          >
            <div className="core-row core-wrap mt-4">
              <span className="core-tag core-green">Beginner</span>
              <span className="core-tag">
                <Clock size={13} aria-hidden="true" />
                {chapter.minutes} min
              </span>
              <span className="core-tag">Published chapter</span>
            </div>
          </CoreHeading>
          <details className="mdx-mobile-toc">
            <summary>
              <span>On this page</span>
              <span className="mdx-toc-count" aria-hidden="true">
                {page.data.toc.length} sections
              </span>
            </summary>
            <nav aria-label="Chapter sections" className="mdx-mobile-toc-links">
              {page.data.toc.map((heading) => (
                <a key={heading.url} href={heading.url} data-depth={heading.depth}>
                  {heading.title}
                </a>
              ))}
            </nav>
          </details>
          <div className="fem-mdx">
            <Body components={handbookComponents} />
          </div>
          <div className="core-lesson-bottom">
            <ChapterCompletion id={chapter.id} />
            <Link href="/learn" className="fem-action">
              All chapters
            </Link>
          </div>
          <nav className="mdx-chapter-nav" aria-label="Chapter navigation">
            {previous ? (
              <Link href={chapterHref(previous)} className="core-panel">
                <span className="core-row">
                  <ArrowLeft size={14} aria-hidden="true" />
                  Previous chapter
                </span>
                <strong>{previous.title}</strong>
              </Link>
            ) : (
              <span className="core-small core-muted">Beginning of the handbook</span>
            )}
            {next ? (
              <Link href={chapterHref(next)} className="core-panel">
                <span className="core-row">
                  Next chapter <ArrowRight size={14} aria-hidden="true" />
                </span>
                <strong>{next.title}</strong>
              </Link>
            ) : (
              <Link href="/roadmap" className="core-panel">
                <span>Continue exploring</span>
                <strong>View curriculum →</strong>
              </Link>
            )}
          </nav>
        </article>
        <aside className="core-toc mdx-toc" aria-label="On this page">
          <span className="eyebrow">On this page</span>
          {page.data.toc.map((heading) => (
            <a key={heading.url} href={heading.url} data-depth={heading.depth}>
              {heading.title}
            </a>
          ))}
          <Link className="mt-3 text-primary" href="/learn">
            All published chapters →
          </Link>
        </aside>
      </div>
      <CoreFooter
        note="Frontend Engineering Mastery · Git-backed MDX handbook"
        href="/roadmap"
        label="Back to roadmap"
      />
    </>
  );
}
