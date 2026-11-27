import type { Metadata } from "next";
import { Breadcrumb, CoreFooter, CoreHeading } from "@/components/learning/core-ui";
import { ProgressDashboard } from "@/components/learning/progress-dashboard";

export const metadata: Metadata = { title: "My progress", robots: { index: false, follow: false } };

export default function DashboardPage() {
  return (
    <>
      <Breadcrumb area="Workspace" title="My progress" />
      <CoreHeading
        eyebrow="Learning journal"
        title="Small steps. Strong foundations."
        description="Track what you have actually completed and return to the topics that need more attention. Guest progress stays on this device; signed-in learners can synchronize their progress across devices."
      />
      <ProgressDashboard />
      <CoreFooter
        note="Progress is self-reported, not a certification or skill assessment."
        href="/learn"
        label="Return to learning"
      />
    </>
  );
}
