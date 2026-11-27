import test from "node:test";
import assert from "node:assert/strict";
import { classify, resolvePolicy, routes } from "../scripts/performance/policy.mjs";

test("documentation and tests skip the performance audit", () => {
  assert.deepEqual(classify(["MILESTONES.md", "tests/e2e/learning.spec.ts"]), {
    mode: "skip",
    routes: [],
  });
});

test("local UI changes select their representative mobile route", () => {
  assert.deepEqual(classify(["src/app/page.tsx", "tests/e2e/learning.spec.ts"]), {
    mode: "quick",
    routes: [routes.home],
  });
  assert.deepEqual(classify(["src/app/roadmap/page.tsx"]), {
    mode: "quick",
    routes: [routes.roadmap],
  });
});

test("shared CSS and curriculum content select representative routes", () => {
  assert.deepEqual(classify(["src/styles/application-shell.css"]), {
    mode: "quick",
    routes: Object.values(routes).sort(),
  });
  assert.deepEqual(classify(["content/handbook/web-internet-fundamentals/new-lesson.mdx"]), {
    mode: "quick",
    routes: [routes.chapter, routes.roadmap],
  });
});

test("unknown or high-impact paths override quick and skip modes", () => {
  for (const path of [
    "package.json",
    "pnpm-lock.yaml",
    "next.config.mjs",
    "src/app/layout.tsx",
    "src/lib/learning-sync.ts",
    ".github/workflows/performance.yml",
    "scripts/performance/config.cjs",
    "src/styles/tokens.css",
    "public/unknown.js",
  ]) {
    assert.equal(classify(["README.md", "src/app/page.tsx", path]).mode, "full");
  }
  assert.equal(classify([]).mode, "full");
  assert.equal(classify(null).mode, "full");
});

test("manual, schedule, release, label and detection failure require full audits", () => {
  const docs = () => ["README.md"];
  assert.equal(resolvePolicy({}, "schedule", docs).mode, "full");
  assert.equal(resolvePolicy({}, "workflow_dispatch", docs).mode, "full");
  const labeled = { pull_request: { labels: [{ name: "performance:full" }] } };
  assert.equal(resolvePolicy(labeled, "pull_request", docs).mode, "full");
  const release = { commits: [{ message: "release: v1" }] };
  assert.equal(resolvePolicy(release, "push", docs).mode, "full");
  assert.equal(resolvePolicy({}, "push", docs).mode, "skip");
  assert.equal(
    resolvePolicy({}, "push", () => {
      throw Error("missing revision");
    }).mode,
    "full",
  );
});
