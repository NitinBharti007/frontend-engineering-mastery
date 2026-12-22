import type { Chapter } from "@/lib/curriculum";

/**
 * The agreed twelve pillars of Frontend System Design.
 * Chapters keep their existing IDs and URLs; pillar order is a learning map,
 * not a renumbering of the published curriculum.
 */
export const systemDesignGroups = [
  {
    id: "requirements",
    title: "01 · Requirements and Capacity Estimation",
    chapters: [1, 2],
  },
  { id: "architecture", title: "02 · Application Architecture", chapters: [3, 24] },
  { id: "state", title: "03 · State Management and Data Flow", chapters: [4, 9] },
  { id: "modeling", title: "04 · Data Modeling and Contracts", chapters: [5] },
  { id: "networking", title: "05 · API and Networking Engineering", chapters: [6, 7] },
  {
    id: "components",
    title: "06 · Component Architecture and UI Engineering",
    chapters: [14],
  },
  { id: "browser", title: "07 · Browser and Rendering Architecture", chapters: [10, 11] },
  {
    id: "performance",
    title: "08 · Performance, Caching and Scalability",
    chapters: [8, 12, 13],
  },
  {
    id: "security",
    title: "09 · Security, Authentication and Authorization",
    chapters: [17],
  },
  {
    id: "reliability",
    title: "10 · Reliability, Real-Time and Offline Systems",
    chapters: [18, 19, 20, 22],
  },
  { id: "inclusive", title: "11 · Accessibility, Localization and UX", chapters: [15, 16] },
  {
    id: "production",
    title: "12 · Testing, Production and Advanced Architecture",
    chapters: [21, 23, 25, 26],
  },
] as const;

/** Case studies 19.27–19.38 are part of the final applied architecture pillar. */
export function groupedSystemDesignChapters(chapters: readonly Chapter[]) {
  return systemDesignGroups.map((group) => ({
    ...group,
    chapters: chapters.filter((chapter) => {
      if (chapter.moduleId !== 19) return false;
      const number = Number(chapter.id.split(".")[1]);
      return (
        group.chapters.some((id) => id === number) ||
        (group.id === "production" && number >= 27 && number <= 38)
      );
    }),
  }));
}
