import { publicMetadata } from "@/lib/site-metadata";
import Link from "next/link";
import { ArrowRight, Map } from "lucide-react";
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
      <section className="fem-hero" aria-labelledby="hero-title">
        <div className="min-w-0">
          <p className="eyebrow !text-primary">The frontend engineering handbook</p>
          <h1 id="hero-title">
            Build things.
            <br />
            Understand <em>why.</em>
          </h1>
          <p>
            A guided journey through the web, JavaScript, React and the engineering decisions behind
            production-ready software. Learn it. Run it. Make it yours.
          </p>
          <div className="fem-hero-actions">
            <Link href="/learn" className="fem-action fem-action-primary">
              Start learning <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/roadmap" className="fem-action">
              Explore roadmap <Map size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <HeroIllustration />
      </section>
      <HomeStats />
      <HomeLearning />
      <CoreFooter
        note="Frontend Engineering Mastery · Learning handbook"
        href="/design-system"
        label="View the design system"
      />
    </>
  );
}
