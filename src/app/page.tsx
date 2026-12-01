import { publicMetadata } from "@/lib/site-metadata";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroIllustration } from "@/components/layout/hero-illustration";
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
        <section className="fem-hero" aria-labelledby="hero-title">
          <div className="min-w-0">
            <p className="doc-kicker">The engineering handbook</p>
            <h1 id="hero-title">Frontend Engineering Mastery</h1>
            <p>
              Understand how the web works, write working code, and learn to make thoughtful
              engineering decisions. From your first request to production-scale frontend systems.
            </p>
            <div className="fem-hero-actions">
              <Link href="/learn" className="fem-action fem-action-primary">
                Start learning <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/roadmap" className="fem-action">
                Explore roadmap
              </Link>
            </div>
          </div>
          <HeroIllustration />
        </section>
        <HomeStats />
        <HomeLearning />
      </div>
      <CoreFooter
        note="Frontend Engineering Mastery · Learning handbook"
        href="/design-system"
        label="View the design system"
      />
    </>
  );
}
