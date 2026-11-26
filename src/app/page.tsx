import Link from "next/link";
import { ArrowRight, Map } from "lucide-react";
import { HeroIllustration } from "@/components/layout/hero-illustration";
import { HomeStats } from "@/components/layout/home-stats";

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
              Preview lesson <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/roadmap" className="fem-action">
              Explore roadmap <Map size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <HeroIllustration />
      </section>
      <HomeStats />
      <section
        className="mt-8 rounded-lg border border-border bg-card p-5 sm:p-6"
        aria-label="Development milestone"
      >
        <p className="eyebrow !text-primary">Milestone 03 / Application shell</p>
        <h2 className="mt-2 font-serif text-2xl">The learning workspace is taking shape.</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Explore the real routes, search all 20 modules, switch your study plan and try both
          themes. The full homepage, lesson and practice screens are the next development milestone.
        </p>
        <Link
          className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
          href="/design-system"
        >
          Explore our design system →
        </Link>
      </section>
    </>
  );
}
