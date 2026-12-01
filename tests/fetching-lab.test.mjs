import assert from "node:assert/strict";
import { test } from "node:test";
import {
  boardRecovery,
  boardSchedule,
  inputSchedule,
  retryTrace,
  searchRace,
} from "../src/lib/fetching-lab.ts";

test("independent requests overlap and two slots enforce the illustrated limit", () => {
  assert.equal(boardSchedule("sequential").total, 1300);
  assert.equal(boardSchedule("parallel").total, 600);
  const limited = boardSchedule("limited");
  assert.equal(limited.total, 700);
  assert.deepEqual(limited.timeline[2], { name: "Activity", start: 400, end: 700 });
  for (let time = 0; time < limited.total; time++) {
    assert.ok(
      limited.timeline.filter((request) => request.start <= time && time < request.end).length <= 2,
    );
  }
});

test("an old response overwrites unguarded state but cannot overwrite a guarded view", () => {
  assert.equal(searchRace("unguarded", 3).title, "Review data model");
  assert.equal(searchRace("unguarded", 4).mismatch, true);
  assert.equal(searchRace("unguarded", 4).title, "Design task API");
  assert.equal(searchRace("guard", 4).title, "Review data model");
  assert.equal(searchRace("guard", 4).first, "Ignored: stale request");
  assert.equal(searchRace("cancel", 2).first, "Canceled");
  assert.equal(searchRace("cancel", 4).title, "Review data model");
});

test("debounce preserves the final burst value while leading throttle can suppress it", () => {
  assert.deepEqual(inputSchedule("every").sends, [0, 100, 180, 600, 650]);
  assert.deepEqual(inputSchedule("debounce").sends, [430, 900]);
  assert.deepEqual(inputSchedule("throttle").sends, [0, 600]);
});

test("retry trace honors bounded attempts, sample jitter, rate guidance and safe methods", () => {
  assert.deepEqual(
    retryTrace("temporary").map((attempt) => attempt.start),
    [0, 480, 1420],
  );
  assert.equal(retryTrace("temporary").at(-1).outcome, "200");
  assert.equal(retryTrace("persistent").length, 3);
  assert.equal(retryTrace("persistent").at(-1).outcome, "503");
  assert.equal(retryTrace("limited")[1].start, 2000);
  assert.equal(retryTrace("timeout")[1].start, 780);
  assert.equal(retryTrace("forbidden").length, 1);
  assert.equal(retryTrace("write").length, 1);
});

test("partial recovery retries only the failed service", () => {
  assert.deepEqual(boardRecovery("members", 1), {
    tasks: "ready",
    members: "failed",
    taskRequests: 1,
    memberRequests: 1,
  });
  assert.deepEqual(boardRecovery("members", 2), {
    tasks: "ready",
    members: "ready",
    taskRequests: 1,
    memberRequests: 2,
  });
  assert.equal(boardRecovery("tasks", 1).tasks, "failed");
  assert.equal(boardRecovery("tasks", 2).taskRequests, 2);
  assert.equal(boardRecovery("tasks", 2).memberRequests, 1);
});
