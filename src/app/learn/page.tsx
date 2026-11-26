import type { Metadata } from "next";
import Link from "next/link";
import { CoreFooter } from "@/components/learning/core-ui";
import { ClosureLesson } from "@/components/learning/closure-lesson";

export const metadata: Metadata = { title: "Closures — Sample lesson" };

export default function LearnPage() {
  return (
    <>
      <div className="fem-breadcrumb">
        <Link href="/roadmap">Roadmap</Link>
        <span aria-hidden="true">/</span>
        <span>Advanced JavaScript</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Closures</span>
      </div>
      <ClosureLesson />
      <CoreFooter
        note="Editorial reader · sample chapter, not the complete module"
        href="/roadmap"
        label="Back to roadmap"
      />
    </>
  );
}
