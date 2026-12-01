import type { Metadata } from "next";
import { Breadcrumb, CoreFooter } from "@/components/learning/core-ui";
import { ProgressDashboard } from "@/components/learning/progress-dashboard";

export const metadata: Metadata = { title: "My progress", robots: { index: false, follow: false } };

export default function DashboardPage() {
  return (
    <div className="doc-study-page">
      <Breadcrumb area="Workspace" title="My progress" />
      <header className="doc-study-header">
        <h1>My progress</h1>
        <p>Review your completed lessons, curriculum modules and practice activities.</p>
      </header>
      <ProgressDashboard />
      <CoreFooter
        note="Completion is self-reported, not a certification or skill assessment."
        href="/learn"
        label="Return to learning"
      />
    </div>
  );
}
