import { describe, expect, it } from "vitest";
import * as auth from "@/lib/auth-model";
import * as progress from "@/lib/progress-model";
import * as practice from "@/lib/practice-model";

const id = "11111111-1111-4111-8111-111111111111";
const day = "2026-11-26";
describe("authentication input", () => {
  it("normalizes valid email and rejects malformed input", () => {
    expect(auth.parseEmail(" A@Example.COM ")).toBe("a@example.com");
    for (const input of [null, "", "a@b", "a b@example.com"])
      expect(auth.parseEmail(input)).toBeNull();
    expect(auth.parsePassword("short", true)).toBeNull();
    expect(auth.parsePassword("short", false)).toBe("short");
    expect(auth.parsePassword("x".repeat(129), false)).toBeNull();
    expect(auth.parsePassword(null, false)).toBeNull();
    expect(auth.parsePassword("long-enough-123", true)).toBe("long-enough-123");
  });
  it("allows only safe configured origins and publishable keys", () => {
    for (const origin of [
      "https://example.com",
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ]) {
      expect(auth.parseSiteOrigin(origin)).toBe(origin);
      expect(auth.parseAuthConfig(origin, "sb_publishable_fixture")).toEqual({
        url: origin,
        key: "sb_publishable_fixture",
      });
    }
    for (const origin of [
      undefined,
      "no-url",
      "http://example.com",
      "https://u:p@example.com",
      "https://example.com/path",
      "https://example.com?x=1",
      "https://example.com/#x",
    ]) {
      expect(auth.parseSiteOrigin(origin)).toBeNull();
      expect(auth.parseAuthConfig(origin, "sb_publishable_fixture")).toBeNull();
    }
    expect(auth.parseAuthConfig("https://example.com", "sb_secret_fixture")).toBeNull();
  });
  it("validates callback codes and recovery marker expiry", () => {
    expect(auth.callbackCode(new URLSearchParams("code=abc-123"))).toBe("abc-123");
    for (const query of [
      "",
      "code=x&code=y",
      "code=x&error=bad",
      "code=%2F",
      "error_description=x",
    ])
      expect(auth.callbackCode(new URLSearchParams(query))).toBeNull();
    const request = auth.recoveryRequest("a@example.com", 1000);
    expect(auth.recoveryRequestEmail(request, 1001)).toBe("a@example.com");
    expect(auth.recoveryRequestEmail(request, 3601000)).toBeNull();
    for (const value of [undefined, "bad", "{}", '["a@example.com",0]'])
      expect(auth.recoveryRequestEmail(value, 1000)).toBeNull();
    const grant = auth.recoveryGrant(id, 1000)!;
    expect(auth.validRecoveryGrant(grant, id, 1001)).toBe(true);
    expect(auth.validRecoveryGrant(grant, id, 601000)).toBe(false);
    expect(auth.validRecoveryGrant(grant, "bad", 1001)).toBe(false);
    expect(auth.recoveryGrant(null)).toBeNull();
  });
});
describe("progress model", () => {
  it("normalizes corrupt and legacy local progress", () => {
    for (const raw of [null, "{", "[]", "3"])
      expect(progress.normalizeProgress(raw, day)).toEqual(progress.emptyProgress(day));
    const p = progress.normalizeProgress(
      JSON.stringify({
        modules: [2, 1, 2, 21],
        chapters: ["01.01", "bad"],
        tasks: [0],
        taskDay: "old",
        lab: true,
        reviewed: [1, 7],
        lesson: true,
      }),
      day,
    );
    expect(p.modules).toEqual([1, 2]);
    expect(p.chapters).toEqual(["01.01"]);
    expect(p.tasks).toEqual([]);
    expect(p.activities).toEqual(["challenge.remove-duplicates"]);
    expect(p.reviewed).toEqual([1]);
    expect(progress.itemsProgress(progress.progressItems(p), day)).toEqual(p);
    expect(progress.toggleChapterId(p.chapters, "01.01")).toEqual([]);
    expect(progress.toggleChapterId([], "02.01")).toEqual(["02.01"]);
    expect(progress.toggleId([1, 2], 1)).toEqual([2]);
    expect(progress.toggleId([2], 1)).toEqual([1, 2]);
    expect(progress.localDay(new Date(2026, 0, 2))).toBe("2026-01-02");
  });
  it("validates patches and merges independent changes", () => {
    const snapshot = { items: ["m:1"], track: "standard" as const, revision: 1, attempts: 0 };
    const patch = { id, add: ["m:2"], remove: ["m:1"] };
    expect(progress.parseSyncPatch(patch)).toEqual(patch);
    for (const value of [
      null,
      [],
      { ...patch, id: "bad" },
      { ...patch, add: ["m:21"] },
      { ...patch, remove: ["m:2"] },
      { ...patch, track: "bad" },
      { ...patch, resetRevision: 1 },
      { ...patch, attempt: { activityId: "bad", passed: true } },
    ])
      expect(progress.parseSyncPatch(value)).toBeNull();
    expect(progress.parseSyncSnapshot(snapshot)).toEqual(snapshot);
    expect(progress.parseSyncSnapshot({ ...snapshot, attempts: -1 })).toBeNull();
    expect(progress.projectPatch({ ...snapshot, items: ["m:1", "m:3"] }, patch).items).toEqual([
      "m:2",
      "m:3",
    ]);
    expect(
      progress.projectPatch(snapshot, { id, add: [], remove: [], resetRevision: 1 }).items,
    ).toEqual([]);
    expect(
      progress.projectPatch(snapshot, {
        id,
        add: [],
        remove: [],
        attempt: { activityId: "quiz.example", passed: true },
      }).attempts,
    ).toBe(1);
    const before = progress.emptyProgress(day);
    const after = { ...before, modules: [2], tasks: [0] };
    expect(progress.progressDelta(before, after).add).toEqual(["d:" + day + ":0", "m:2"]);
    expect(progress.itemsProgress(progress.progressItems(after), "2026-11-27").tasks).toEqual([]);
  });
});
describe("practice responses", () => {
  it("requires exact selections and complete ordered results", () => {
    expect(practice.isCorrectSelection([1, 0], [0, 1])).toBe(true);
    expect(practice.isCorrectSelection([1, 1], [0, 1])).toBe(false);
    expect(practice.isCorrectSelection([], [])).toBe(false);
    expect(practice.isCorrectSelection([0], 0)).toBe(true);
    expect(practice.normalizePreview(null, "test").error).toBeTruthy();
    expect(practice.normalizePreview({ error: "oops" }, "test").error).toBe("oops");
    expect(practice.normalizePreview({ logs: ["ok", 1] }, "lesson").logs).toEqual(["ok"]);
    expect(practice.normalizePreview({ tests: [] }, "test").error).toBeTruthy();
    const result = {
      logs: [],
      tests: practice.challengeSpecs.test.cases.map(({ name }) => ({ name, pass: true })),
    };
    expect(practice.allTestsPassed(practice.normalizePreview(result, "test"), "test")).toBe(true);
    expect(practice.allTestsPassed(result, "lesson")).toBe(false);
    expect(practice.allTestsPassed({ ...result, error: "bad" }, "test")).toBe(false);
  });
});
