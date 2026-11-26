import { defineDocs } from "fumadocs-mdx/macro";
import { loader } from "fumadocs-core/source";
import { chapters, chapterHref } from "./curriculum";
import { modules, type SearchEntry } from "./navigation";

const docs = defineDocs({
  dir: "content/handbook",
});

export const handbook = loader({
  baseUrl: "/learn",
  source: docs.toFumadocsSource(),
});

// Keep the stable curriculum registry and the compiled publication in agreement.
// An unregistered MDX file or a missing chapter fails validation instead of producing a dead link.
export function publishedChapters() {
  const pages = handbook.getPages();
  if (pages.length !== chapters.length) {
    throw new Error("Published MDX count does not match the chapter registry.");
  }
  return chapters.map((chapter) => {
    const page = pages.find((item) => item.url === chapterHref(chapter));
    if (!page || page.data.title !== chapter.title) {
      throw new Error("Missing or mismatched MDX chapter: " + chapter.id);
    }
    return { chapter, page };
  });
}

export function handbookSearchEntries(): SearchEntry[] {
  return publishedChapters().map(({ chapter, page }) => ({
    href: page.url,
    label: page.data.title,
    detail: "Chapter " + chapter.id + " · " + modules[chapter.moduleId - 1].title,
    keywords: [
      page.data.description ?? "",
      ...page.data.toc.map((heading) => (typeof heading.title === "string" ? heading.title : "")),
    ].join(" "),
  }));
}
