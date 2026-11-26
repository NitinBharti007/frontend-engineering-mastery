import type { Metadata } from "next";
import { RoutePreview } from "@/components/layout/route-preview";

export const metadata: Metadata = { title: "Coding lab" };

export default function Page() {
  return (
    <RoutePreview
      title="Coding lab"
      eyebrow="Practice / Coding lab"
      heading="Write it. Run it. Refine it."
      description="A dedicated workspace for logic-building exercises, editable examples and automated test cases."
    >
      <h2 id="arrays" className="mt-3 text-lg font-semibold">
        Array challenges — Remove duplicates
      </h2>
    </RoutePreview>
  );
}
