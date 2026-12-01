import { publicMetadata } from "@/lib/site-metadata";
import Link from "next/link";
import { CoreFooter, CoreHeading } from "@/components/learning/core-ui";
import { ChapterIndex } from "@/components/learning/chapter-index";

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
      <div className="doc-library-page">
        <CoreHeading
          eyebrow="Handbook"
          title="Learning library"
          description="Explore the published lessons by module. Read the explanations, try the interactive examples and build your understanding."
        />
        <ChapterIndex />
        <div className="doc-library-more">
          <Link href="/roadmap" className="text-primary">
            View all planned modules in the roadmap →
          </Link>
        </div>
        <div id="closures" className="doc-library-more">
          <Link href="/playground/closures" className="doc-inline-link">
            Practice JavaScript closures in the coding lab →
          </Link>
        </div>
      </div>
      <CoreFooter
        note="The handbook contains published chapters only."
        href="/roadmap"
        label="Back to roadmap"
      />
    </>
  );
}
