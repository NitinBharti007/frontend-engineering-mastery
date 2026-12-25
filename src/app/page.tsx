import { publicMetadata, siteDescription } from "@/lib/site-metadata";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeLearning } from "@/components/learning/home-learning";

export const metadata = publicMetadata("/", "Frontend Engineering Mastery", siteDescription);

export default function Home() {
  return (
    <div className="doc-overview">
      <div className="fem-breadcrumb">
        <span>Handbook</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Overview</span>
      </div>
      <section className="fem-hero doc-introduction" aria-labelledby="hero-title">
        <h1 id="hero-title">Frontend Engineering Mastery</h1>
        <p className="doc-intro-description">
          A practical learning handbook for becoming a stronger frontend engineer. Start with
          web fundamentals, HTML, CSS, and JavaScript, then move into TypeScript, React,
          Next.js, testing, performance, security, and frontend system design.
        </p>
        <div className="fem-hero-actions">
          <Link href="/learn" className="fem-action fem-action-primary">
            Start learning <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/roadmap" className="doc-inline-link doc-roadmap-link">
            Explore roadmap <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <HomeLearning />
    </div>
  );
}
