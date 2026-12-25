import { publicMetadata, siteDescription } from "@/lib/site-metadata";
import Link from "next/link";
import { ArrowRight, BookOpen, Map } from "lucide-react";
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
        <div className="fem-landing-hero-copy">
          <p className="fem-landing-kicker">FRONTEND ENGINEERING MASTERY</p>
          <h1 id="hero-title">Understand the web. Build better interfaces. Engineer for scale.</h1>
          <p className="doc-intro-description">
            A hands-on handbook that connects frontend fundamentals with the decisions behind real
            applications. Learn the tools, understand why patterns work, and practice building
            interfaces that are accessible, fast, and maintainable.
          </p>
          <div className="fem-hero-actions">
            <Link href="/learn" className="fem-action fem-action-primary">
              Start learning <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/roadmap" className="doc-inline-link doc-roadmap-link">
              Explore roadmap <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="fem-landing-watermark" aria-hidden="true">
          <span>{"{ }"}</span>
          <span>{"</>"}</span>
        </div>
        <div className="fem-landing-highlights" aria-label="What this handbook offers">
          <span>20-module roadmap</span>
          <span>Real-world scenarios</span>
          <span>Interactive explanations</span>
          <span>Architecture and interviews</span>
        </div>
      </section>
      <HomeLearning />
    </div>
  );
}
