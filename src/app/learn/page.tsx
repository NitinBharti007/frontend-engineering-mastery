import { publicMetadata } from "@/lib/site-metadata";
import Link from "next/link";
import { CoreFooter, CoreHeading } from "@/components/learning/core-ui";
import { ChapterIndex } from "@/components/learning/chapter-index";
import { ClosureLesson } from "@/components/learning/closure-lesson";

export const metadata = publicMetadata(
  "/learn",
  "Lesson reader",
  "Read published frontend engineering chapters, follow the curriculum and try interactive examples.",
);

export default function LearnPage() {
  return (
    <>
      <div className="fem-breadcrumb">
        <Link href="/roadmap">Roadmap</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Lesson reader</span>
      </div>
      <CoreHeading
        eyebrow="The engineering handbook / Library"
        title="Read. Run. Understand."
        description="Explore published chapters in curriculum order. New chapters will appear here as they are written and reviewed."
      />
      <ChapterIndex />
      <div className="mt-12 border-t border-border pt-6">
        <p className="eyebrow mb-4">Interactive sample · Advanced JavaScript</p>
        <ClosureLesson />
      </div>
      <CoreFooter
        note="Published chapters plus the original interactive closure sample"
        href="/roadmap"
        label="Back to roadmap"
      />
    </>
  );
}
