import { publicMetadata, siteDescription } from "@/lib/site-metadata";
import Link from "next/link";
import { ArrowRight, BookOpen, Code2, Layers3, Map, Target, Trophy } from "lucide-react";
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
      <section className="fem-landing-hero" aria-labelledby="hero-title">
        <div className="fem-landing-hero-copy">
          <p className="fem-landing-kicker"><BookOpen size={15} aria-hidden="true" /> Frontend Engineering Mastery</p>
          <h1 id="hero-title">Learn the skills behind <span>real frontend work.</span></h1>
          <p className="fem-landing-description">
            Start with how the web works, then build interfaces, manage application data,
            test your work, and make sound architecture decisions. Learn by doing, from
            fundamentals to production-ready frontend engineering.
          </p>
          <div className="fem-landing-actions">
            <Link href="/learn" className="fem-action fem-action-primary">
              Start learning <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/roadmap" className="fem-landing-secondary">
              <Map size={17} aria-hidden="true" /> View roadmap
            </Link>
          </div>
        </div>
        <div className="fem-landing-art" aria-hidden="true">
          <span className="fem-landing-art-dots" />
          <span className="fem-landing-art-tile fem-landing-art-code"><Code2 strokeWidth={1.8} /></span>
          <span className="fem-landing-art-tile fem-landing-art-braces">{"{ }"}</span>
        </div>
        <div className="fem-landing-features" aria-label="Learning highlights">
          <div><Layers3 size={21} aria-hidden="true" /><span><strong>Structured learning</strong><small>A clear, practical path</small></span></div>
          <div><Target size={21} aria-hidden="true" /><span><strong>Real-world context</strong><small>Learn through examples</small></span></div>
          <div><Code2 size={21} aria-hidden="true" /><span><strong>Build and design</strong><small>From features to systems</small></span></div>
          <div><Trophy size={21} aria-hidden="true" /><span><strong>Career focused</strong><small>Practice and interviews</small></span></div>
        </div>
      </section>
      <HomeLearning />
    </div>
  );
}
