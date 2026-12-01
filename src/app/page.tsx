import { publicMetadata } from "@/lib/site-metadata";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeStats } from "@/components/layout/home-stats";
import { HomeLearning } from "@/components/learning/home-learning";
import { CoreFooter } from "@/components/learning/core-ui";

export const metadata = publicMetadata(
  "/",
  "Frontend Engineering Mastery",
  "Learn frontend engineering from web fundamentals to practical JavaScript, React and architecture. Explore the published handbook and practice tools.",
);

export default function Home() {
  return (
    <>
      <div className="fem-breadcrumb">
        <span>Handbook</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Overview</span>
      </div>
      <div className="doc-overview">
        <section className="fem-hero doc-introduction" aria-labelledby="hero-title">
          <p className="doc-kicker">The engineering handbook</p>
          <h1 id="hero-title">Frontend Engineering Mastery</h1>
          <p className="doc-intro-lead">
            Learn how the web works, how to build reliable interfaces, and why engineering
            decisions matter.
          </p>
          <p className="doc-intro-description">
            Start with the fundamentals and work toward production-ready frontend systems. Every
            published chapter connects a concept to practical examples, interactive experiments
            and real engineering trade-offs.
          </p>
          <div className="fem-hero-actions">
            <Link href="/learn" className="fem-action fem-action-primary">
              Start learning <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/roadmap" className="doc-inline-link doc-roadmap-link">
              Explore roadmap <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <HomeStats />
        </section>
        <HomeLearning />
        <CoreFooter
          note="Frontend Engineering Mastery · Learning handbook"
          href="/design-system"
          label="View the design system"
        />
      </div>
    </>
  );
}
