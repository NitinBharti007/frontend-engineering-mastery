import assert from "node:assert/strict";
import { test } from "node:test";
import {
  alertDecision,
  errorBudget,
  percentile,
  redact,
  successRate,
  traceSummary,
} from "../src/lib/observability-lab.ts";
test("SLI and error budget respect boundaries", () => {
  assert.equal(successRate(999, 1000), 99.9);
  assert.equal(successRate(0, 0), 0);
  assert.equal(errorBudget(1000, 99.9), 1);
  assert.equal(errorBudget(100, 110), 0);
});
test("percentile does not mutate source data", () => {
  const samples = [100, 20, 80, 300];
  assert.equal(percentile(samples, 50), 80);
  assert.equal(percentile(samples, 99), 300);
  assert.deepEqual(samples, [100, 20, 80, 300]);
  assert.equal(percentile([], 95), 0);
});
test("trace summary isolates correlated events", () => {
  assert.deepEqual(
    traceSummary(
      [
        { traceId: "a", span: "db", duration: 200, error: true },
        { traceId: "b", span: "api", duration: 50 },
      ],
      "a",
    ),
    { spans: 1, slowest: "db", errors: 1 },
  );
});
test("alerts require sufficient traffic and redact secrets", () => {
  assert.equal(alertDecision(10, 100, 50, 5), "alert");
  assert.equal(alertDecision(10, 10, 50, 5), "insufficient traffic");
  assert.equal(alertDecision(0, 100, 50, 5), "healthy");
  const safe = redact({
    action: "save",
    traceId: "t1",
    email: "private@example.test",
    token: "secret",
  });
  assert.equal(safe.email, "[redacted]");
  assert.equal(safe.token, "[redacted]");
  assert.equal(JSON.stringify(safe).includes("secret"), false);
});
