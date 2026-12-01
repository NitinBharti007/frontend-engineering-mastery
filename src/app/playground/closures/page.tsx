import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Breadcrumb, CoreFooter } from "@/components/learning/core-ui";
import { ClosureLesson } from "@/components/learning/closure-lesson";

export const metadata: Metadata = {
  title: "JavaScript closures practice",
  description:
    "Explore retained lexical bindings with an execution trace and JavaScript exercises.",
  robots: { index: false, follow: false },
};

export default function ClosuresPracticePage() {
  return (
    <div className="doc-study-page doc-practice-page">
      <Breadcrumb area="Coding lab" title="Closures" />
      <header className="doc-study-header">
        <Link href="/playground" className="doc-inline-link mb-3 text-sm">
          <ArrowLeft size={15} aria-hidden="true" /> Back to coding lab
        </Link>
        <h1>JavaScript closures</h1>
        <p>
          Explore how functions retain access to variables from their surrounding scope. This
          practice exercise is available before the full Advanced JavaScript module.
        </p>
      </header>
      <ClosureLesson />
      <CoreFooter note="Module 05 · Practice exercise" href="/playground" label="Coding lab" />
    </div>
  );
}
