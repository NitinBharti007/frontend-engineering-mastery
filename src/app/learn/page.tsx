import type { Metadata } from "next";
import { RoutePreview } from "@/components/layout/route-preview";

export const metadata: Metadata = { title: "Lesson reader" };

export default function Page() {
  return (
    <RoutePreview
      title="Lesson reader"
      eyebrow="Handbook / Learning"
      heading="Understand the why."
      description="Theory, internal working, examples and interactive explanations."
    >
      <h2 id="closures" className="mt-3 text-lg font-semibold">
        05.04 — Understanding closures
      </h2>
    </RoutePreview>
  );
}
