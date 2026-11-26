import type { Metadata } from "next";
import { RoutePreview } from "@/components/layout/route-preview";

export const metadata: Metadata = { title: "My progress" };

export default function Page() {
  return (
    <RoutePreview
      title="My progress"
      eyebrow="Workspace / Progress"
      heading="Make every chapter count."
      description="Your future home for learning records, practice results and revision."
    >
      <h2 className="mt-3 text-lg font-semibold">Personal learning dashboard</h2>
    </RoutePreview>
  );
}
