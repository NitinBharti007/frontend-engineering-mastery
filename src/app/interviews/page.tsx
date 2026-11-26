import type { Metadata } from "next";
import { RoutePreview } from "@/components/layout/route-preview";

export const metadata: Metadata = { title: "Interview prep" };

export default function Page() {
  return (
    <RoutePreview
      title="Interview prep"
      eyebrow="Practice / Interviews"
      heading="Think like an engineer."
      description="Prepare for conceptual, output-based, machine coding and system design interviews."
    >
      <h2 className="mt-3 text-lg font-semibold">Frontend interview question bank</h2>
    </RoutePreview>
  );
}
