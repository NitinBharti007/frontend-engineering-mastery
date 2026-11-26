import type { Metadata } from "next";
import { Breadcrumb, CoreFooter, CoreHeading } from "@/components/learning/core-ui";
import { CurriculumRoadmap } from "@/components/learning/curriculum-roadmap";

export const metadata: Metadata = { title: "Learning roadmap" };

export default function RoadmapPage() {
  return (
    <>
      <Breadcrumb area="Handbook" title="Roadmap" />
      <CoreHeading
        eyebrow="The complete curriculum / 20 modules"
        title="One path. Two study tracks."
        description="Start with the web itself and work toward the design, debugging and architectural decisions of experienced frontend engineers. Both tracks cover exactly the same material."
      />
      <CurriculumRoadmap />
      <CoreFooter
        note="All 20 modules are included; the available chapter is a sample."
        href="/dashboard"
        label="Review progress"
      />
    </>
  );
}
