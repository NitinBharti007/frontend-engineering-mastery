import type { Metadata } from "next";
import { TrackSelector } from "@/components/layout/track-selector";
import { modules, moduleAnchor } from "@/lib/navigation";

export const metadata: Metadata = { title: "Learning roadmap" };

export default function RoadmapPage() {
  return (
    <>
      <div className="fem-breadcrumb">
        <span>Handbook</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Learning roadmap</span>
      </div>
      <p className="eyebrow !text-primary">20 modules / 2 learning tracks</p>
      <h1 className="editorial-heading mb-3 mt-2">Your learning roadmap.</h1>
      <p className="mb-6 max-w-2xl text-sm text-muted-foreground">
        The complete approved curriculum. This navigable index supports global search now; the full
        roadmap UI and completion tracking will follow.
      </p>
      <TrackSelector />
      <section
        className="mt-6 overflow-hidden rounded-lg border border-border bg-card"
        aria-label="Curriculum modules"
      >
        {modules.map(({ id, title, description }) => (
          <article
            id={moduleAnchor(id)}
            key={id}
            className="flex items-start gap-3 border-b border-border p-4 last:border-0 target:bg-accent sm:gap-4"
          >
            <span className="mt-0.5 shrink-0 font-mono text-xs text-muted-foreground">
              {String(id).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">{title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{description}</p>
            </div>
            <span className="shrink-0 rounded-sm bg-muted px-2 py-1 text-[10px] text-muted-foreground">
              Planned
            </span>
          </article>
        ))}
      </section>
    </>
  );
}
