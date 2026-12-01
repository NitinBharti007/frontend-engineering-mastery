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
          Follow the complete curriculum from web fundamentals to senior engineering. Choose a
          study schedule that fits your time.
        </p>
      </header>
      <CurriculumRoadmap />
      <CoreFooter
        note="Published lessons and planned modules are identified separately."
        href="/dashboard"
        label="Review progress"
      />
    </div>
  );
}
