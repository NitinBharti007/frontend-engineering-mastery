import { publicMetadata } from "@/lib/site-metadata";
import { Breadcrumb, CoreFooter, CoreHeading } from "@/components/learning/core-ui";
import { InterviewQuestions } from "@/components/learning/interview-questions";

export const metadata = publicMetadata(
  "/interviews",
  "Interview prep",
  "Practice explaining frontend fundamentals and engineering decisions with sample interview questions.",
);

export default function InterviewsPage() {
  return (
    <>
      <Breadcrumb area="Practice" title="Interview prep" />
      <CoreHeading
        eyebrow="From concepts to decisions"
        title="Explain your thinking."
        description="Practice answering clearly before revealing the reference explanation. Questions progress from fundamentals to realistic engineering decisions."
      />
      <InterviewQuestions />
      <CoreFooter
        note="Sample question bank · 6 questions, full bank planned"
        href="/playground"
        label="Try coding challenges"
      />
    </>
  );
}
