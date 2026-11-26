/** Local preview progress is self-reported and is not authorization or certification. */
export type LearningProgress = {
  activities: string[];
  chapters: string[];
  modules: number[];
  tasks: number[];
  taskDay: string;
  lesson: boolean;
  lab: boolean;
  reviewed: number[];
};

export function emptyProgress(day = ""): LearningProgress {
  return {
    activities: [],
    chapters: [],
    modules: [],
    tasks: [],
    taskDay: day,
    lesson: false,
    lab: false,
    reviewed: [],
  };
}

export function localDay(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join("-");
}

function validIds(value: unknown, min: number, max: number): number[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(value.filter((n): n is number => Number.isInteger(n) && n >= min && n <= max)),
  ].sort((a, b) => a - b);
}

function validChapterIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.filter(
        (id): id is string =>
          typeof id === "string" && /^(0[1-9]|1[0-9]|20)\.(0[1-9]|[1-9][0-9])$/.test(id),
      ),
    ),
  ].sort();
}

export function toggleChapterId(ids: readonly string[], id: string): string[] {
  return validChapterIds(ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
}

export function completedActivities(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.filter(
        (id): id is string =>
          typeof id === "string" &&
          id.length <= 100 &&
          /^(quiz|prediction|challenge)\.[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(id),
      ),
    ),
  ]
    .sort()
    .slice(0, 10000);
}

export function recordActivity(ids: readonly string[], id: string): string[] {
  return completedActivities([...ids, id]);
}

export function normalizeProgress(raw: string | null, day: string): LearningProgress {
  try {
    const parsed: unknown = JSON.parse(raw ?? "null");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return emptyProgress(day);
    const value = parsed as Partial<LearningProgress>;
    const activities = completedActivities(value.activities);
    if (value.lab === true && !activities.includes("challenge.remove-duplicates")) {
      activities.push("challenge.remove-duplicates");
      activities.sort();
    }
    return {
      activities,
      chapters: validChapterIds(value.chapters),
      modules: validIds(value.modules, 1, 20),
      tasks: value.taskDay === day ? validIds(value.tasks, 0, 5) : [],
      taskDay: day,
      lesson: value.lesson === true,
      lab: activities.includes("challenge.remove-duplicates"),
      reviewed: validIds(value.reviewed, 1, 6),
    };
  } catch {
    return emptyProgress(day);
  }
}

export function toggleId(ids: readonly number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((n) => n !== id) : [...ids, id].sort((a, b) => a - b);
}

/** Cloud completion keys are sets, not counters. Daily tasks include the local calendar day. */
export type LearningTrack = "intensive" | "standard";
export type SyncSnapshot = {
  items: string[];
  track: LearningTrack;
  revision: number;
  attempts: number;
};
export type SyncPatch = {
  id: string;
  add: string[];
  remove: string[];
  track?: LearningTrack;
  resetRevision?: number;
  attempt?: { activityId: string; passed: boolean };
};
export type SyncReply =
  | { kind: "guest" }
  | { kind: "account" | "conflict"; userId: string; snapshot: SyncSnapshot }
  | { kind: "identity-changed" }
  | { kind: "unavailable" };

export const maxSyncItems = 20000;
export const maxSyncBytes = 2500000;

export function isLearningTrack(value: unknown): value is LearningTrack {
  return value === "intensive" || value === "standard";
}

export function isLearningItem(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 102 &&
    /^(lesson:closure|m:([1-9]|1[0-9]|20)|c:(0[1-9]|1[0-9]|20)[.](0[1-9]|[1-9][0-9])|i:[1-6]|a:(quiz|prediction|challenge)[.][a-z0-9]+([.-][a-z0-9]+)*|d:[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01]):[0-5])$/.test(
      value,
    )
  );
}

export function isLearningItems(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= maxSyncItems &&
    value.every(isLearningItem) &&
    new Set(value).size === value.length
  );
}

export function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}

function isCounter(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 2147483647;
}

export function parseSyncPatch(value: unknown): SyncPatch | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const p = value as Partial<SyncPatch>;
  if (!isUuid(p.id) || !isLearningItems(p.add) || !isLearningItems(p.remove)) return null;
  const remove = new Set(p.remove);
  if (p.add.some((item) => remove.has(item))) return null;
  if (p.track !== undefined && !isLearningTrack(p.track)) return null;
  if (
    p.attempt !== undefined &&
    (!p.attempt ||
      typeof p.attempt !== "object" ||
      typeof p.attempt.activityId !== "string" ||
      !isLearningItem("a:" + p.attempt.activityId) ||
      typeof p.attempt.passed !== "boolean")
  )
    return null;
  if (
    p.resetRevision !== undefined &&
    (!isCounter(p.resetRevision) ||
      p.add.length ||
      p.remove.length ||
      p.track !== undefined ||
      p.attempt !== undefined)
  )
    return null;
  return {
    id: p.id,
    add: p.add,
    remove: p.remove,
    ...(p.track === undefined ? {} : { track: p.track }),
    ...(p.resetRevision === undefined ? {} : { resetRevision: p.resetRevision }),
    ...(p.attempt === undefined
      ? {}
      : { attempt: { activityId: p.attempt.activityId, passed: p.attempt.passed } }),
  };
}

export function parseSyncSnapshot(value: unknown): SyncSnapshot | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const p = value as Partial<SyncSnapshot>;
  if (
    !isLearningItems(p.items) ||
    !isLearningTrack(p.track) ||
    !isCounter(p.revision) ||
    !isCounter(p.attempts)
  )
    return null;
  return { items: [...p.items].sort(), track: p.track, revision: p.revision, attempts: p.attempts };
}

export function progressItems(progress: LearningProgress): string[] {
  return [
    ...new Set(
      [
        ...progress.modules.map((id) => "m:" + id),
        ...progress.chapters.map((id) => "c:" + id),
        ...progress.activities.map((id) => "a:" + id),
        ...progress.reviewed.map((id) => "i:" + id),
        ...progress.tasks.map((id) => "d:" + progress.taskDay + ":" + id),
        ...(progress.lesson ? ["lesson:closure"] : []),
        ...(progress.lab ? ["a:challenge.remove-duplicates"] : []),
      ].filter(isLearningItem),
    ),
  ].sort();
}

export function itemsProgress(items: readonly string[], day: string): LearningProgress {
  const progress = emptyProgress(day);
  for (const item of items) {
    if (!isLearningItem(item)) continue;
    if (item.startsWith("m:")) progress.modules.push(Number(item.slice(2)));
    else if (item.startsWith("c:")) progress.chapters.push(item.slice(2));
    else if (item.startsWith("a:")) progress.activities.push(item.slice(2));
    else if (item.startsWith("i:")) progress.reviewed.push(Number(item.slice(2)));
    else if (item.startsWith("d:" + day + ":")) progress.tasks.push(Number(item.slice(-1)));
    else if (item === "lesson:closure") progress.lesson = true;
  }
  return normalizeProgress(JSON.stringify(progress), day);
}

export function progressDelta(before: LearningProgress, after: LearningProgress) {
  const previous = new Set(progressItems(before));
  const next = new Set(progressItems(after));
  return {
    add: [...next].filter((item) => !previous.has(item)),
    remove: [...previous].filter((item) => !next.has(item)),
  };
}

/** Optimistic projection only. The server's revision and attempt count stay authoritative. */
export function projectPatch(snapshot: SyncSnapshot, patch: SyncPatch): SyncSnapshot {
  const items = new Set(patch.resetRevision === undefined ? snapshot.items : []);
  for (const item of patch.add) items.add(item);
  if (patch.attempt?.passed) items.add("a:" + patch.attempt.activityId);
  for (const item of patch.remove) items.delete(item);
  return {
    ...snapshot,
    items: [...items].sort(),
    track: patch.track ?? snapshot.track,
    attempts: snapshot.attempts + (patch.attempt ? 1 : 0),
  };
}
