/** Local preview progress is self-reported and is not authorization or certification. */
export type LearningProgress = {
  modules: number[];
  tasks: number[];
  taskDay: string;
  lesson: boolean;
  lab: boolean;
  reviewed: number[];
};

export function emptyProgress(day = ""): LearningProgress {
  return { modules: [], tasks: [], taskDay: day, lesson: false, lab: false, reviewed: [] };
}

export function localDay(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join("-");
}

function validIds(value: unknown, min: number, max: number): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((n): n is number => Number.isInteger(n) && n >= min && n <= max))].sort(
    (a, b) => a - b,
  );
}

export function normalizeProgress(raw: string | null, day: string): LearningProgress {
  try {
    const parsed: unknown = JSON.parse(raw ?? "null");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return emptyProgress(day);
    const value = parsed as Partial<LearningProgress>;
    return {
      modules: validIds(value.modules, 1, 20),
      tasks: value.taskDay === day ? validIds(value.tasks, 0, 5) : [],
      taskDay: day,
      lesson: value.lesson === true,
      lab: value.lab === true,
      reviewed: validIds(value.reviewed, 1, 6),
    };
  } catch {
    return emptyProgress(day);
  }
}

export function toggleId(ids: readonly number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((n) => n !== id) : [...ids, id].sort((a, b) => a - b);
}
