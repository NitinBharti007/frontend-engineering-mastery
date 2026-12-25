import { publicMetadata, siteDescription } from "@/lib/site-metadata";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeLearning } from "@/components/learning/home-learning";

export const metadata = publicMetadata("/", "Frontend Engineering Mastery", siteDescription);

export default function Home() {
  return (
    <div className="doc-overview fem-landing">
      <div className="fem-breadcrumb">
        <span>Handbook</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Overview</span>
      </div>
      <section className="fem-hero doc-introduction fem-landing-hero" aria-labelledby="hero-title">
        <p className="fem-landing-kicker">A complete frontend learning journey</p>
        <h1 id="hero-title">Learn to build frontend applications with confidence.</h1>
        <p className="doc-intro-description">
          From your first HTML page to designing production-ready applications. Follow a clear
          roadmap, learn with practical examples, and grow your frontend engineering skills
          one chapter at a time.
        </p>
        <div className="fem-hero-actions">
          <Link href="/learn" className="fem-action fem-action-primary">
            Start learning <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/roadmap" className="doc-inline-link doc-roadmap-link">
            Explore roadmap <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <div className="fem-landing-highlights" aria-label="What this handbook offers">
          <span>Step-by-step roadmap</span>
          <span>Practical examples</span>
          <span>Interactive learning</span>
          <span>Interview preparation</span>
        </div>
      </section>
      <HomeLearning />
    </div>
  );
}
