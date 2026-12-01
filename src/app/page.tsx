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
    <div className="doc-overview">
      <div className="fem-breadcrumb">
        <span>Handbook</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Overview</span>
      </div>
      <section className="fem-hero doc-introduction" aria-labelledby="hero-title">
        <h1 id="hero-title">Frontend Engineering Mastery</h1>
        <p className="doc-intro-description">
          A practical handbook for frontend engineers. Learn the fundamentals, explore real
          examples, and understand how to design reliable applications.
        </p>
        <div className="fem-hero-actions">
          <Link href="/learn" className="fem-action fem-action-primary">
            Start learning <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/roadmap" className="doc-inline-link doc-roadmap-link">
            Explore roadmap <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <HomeStats />
        </div>
      </section>
      <HomeLearning />
      <CoreFooter
        note="Frontend Engineering Mastery · Learning handbook"
        href="/design-system"
        label="Design system"
      />
    </div>
  );
}
