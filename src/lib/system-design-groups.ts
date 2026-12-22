import type { Chapter } from "@/lib/curriculum";

/** Shared topic boundaries for Module 19. IDs and lesson URLs remain unchanged. */
export const systemDesignGroups = [
  { id: "foundations", title: "Foundations & planning", start: 1, end: 3 },
  { id: "data", title: "State, data & APIs", start: 4, end: 9 },
  { id: "experience", title: "Rendering, performance & UI", start: 10, end: 16 },
  { id: "reliability", title: "Security, real-time & offline", start: 17, end: 20 },
  { id: "delivery", title: "Quality, operations & delivery", start: 21, end: 24 },
  { id: "case-studies", title: "Real-world system designs", start: 25, end: 38 },
] as const;

export function groupedSystemDesignChapters(chapters: readonly Chapter[]) {
  return systemDesignGroups.map((group) => ({
    ...group,
    chapters: chapters.filter((chapter) => {
      if (chapter.moduleId !== 19) return false;
      const number = Number(chapter.id.split(".")[1]);
      return number >= group.start && number <= group.end;
    }),
  }));
}
