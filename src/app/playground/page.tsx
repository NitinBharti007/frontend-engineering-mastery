import type { Metadata } from "next";
import { Breadcrumb, CoreFooter, CoreHeading } from "@/components/learning/core-ui";
import { CodingChallenge } from "@/components/learning/coding-challenge";

export const metadata: Metadata = { title: "Coding lab" };

export default function PlaygroundPage() {
  return (
    <>
      <Breadcrumb area="Practice" title="Coding lab" />
      <CoreHeading
        eyebrow="Learn by doing / JavaScript"
        title="Make it work. Then make it better."
        description="Build an implementation, test the edge cases and understand the engineering trade-offs. Try the working sample challenge below."
      />
      <CodingChallenge />
      <CoreFooter
        note="Local JavaScript only · sample evaluator, not a production sandbox"
        href="/interviews"
        label="Practice interviews"
      />
    </>
  );
}
