import { publicMetadata } from "@/lib/site-metadata";
import { Breadcrumb, CoreFooter } from "@/components/learning/core-ui";
import { CurriculumRoadmap } from "@/components/learning/curriculum-roadmap";

export const metadata = publicMetadata(
  "/roadmap",
  "Learning roadmap",
  "Explore the 20-module frontend curriculum and choose an intensive or standard study track.",
);

export default function RoadmapPage() {
  return (
    <div className="doc-study-page">
      <Breadcrumb area="Handbook" title="Roadmap" />
      <header className="doc-study-header">
        <h1>Learning roadmap</h1>
        <p>
          See how the skills connect, from your first web page to production architecture. Explore
          the phases, choose a study pace, and pick up where you left off.
        </p>
      </header>
      <CurriculumRoadmap />
      <CoreFooter
        note="The roadmap shows the full learning path. Open any available lesson to start studying."
        href="/dashboard"
        label="Review progress"
      />
    </div>
  );
}
