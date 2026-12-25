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
        <div className="fem-landing-watermark" aria-hidden="true">
          <span>{"{ }"}</span>
          <span>{"</>"}</span>
        </div>
      </section>
      <HomeLearning />
    </div>
  );
}
