import { publicMetadata } from "@/lib/site-metadata";
import { Breadcrumb, CoreFooter } from "@/components/learning/core-ui";
import { InterviewQuestions } from "@/components/learning/interview-questions";

export const metadata = publicMetadata(
  "/interviews",
  "Interview prep",
  "Practice explaining frontend fundamentals and engineering decisions with sample interview questions.",
);

export default function InterviewsPage() {
  return (
    <div className="doc-study-page doc-interview-page">
      <Breadcrumb area="Practice" title="Interview prep" />
      <header className="doc-study-header">
        <h1>Interview preparation</h1>
        <p>
          Answer each question in your own words, compare it with the reference explanation and
          record what you have reviewed.
        </p>
      </header>
      <InterviewQuestions />
      <CoreFooter
        note="Question bank · Additional questions will accompany published chapters"
        href="/learn"
        label="Return to the handbook"
      />
    </div>
  );
}
