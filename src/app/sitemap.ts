import type { MetadataRoute } from "next";
import { chapters, chapterHref } from "@/lib/curriculum";
import { sitePolicy } from "@/lib/site-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const { index, origin } = sitePolicy();
  if (!index || !origin) return [];
  return [
    "/",
    "/roadmap",
    "/learn",
    "/playground",
    "/interviews",
    ...chapters.map(chapterHref),
  ].map((path) => ({ url: new URL(path, origin).href }));
}
