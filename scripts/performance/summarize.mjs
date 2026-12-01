import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] || "performance-reports";
const records = [];
for (const build of ["baseline", "current"]) {
  for (const profile of ["mobile", "desktop"]) {
    const directory = join(root, build, profile);
    if (!existsSync(directory)) continue;
    const manifestPath = join(directory, "manifest.json");
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    const groups = new Map();
    for (const entry of manifest) {
      const report = JSON.parse(
        readFileSync(join(directory, entry.jsonPath.split(/[\\/]/).pop()), "utf8"),
      );
      const route = new URL(report.finalDisplayedUrl || report.finalUrl || report.requestedUrl)
        .pathname;
      const resources = report.audits["resource-summary"].details.items;
      const metrics = {
        performance: report.categories.performance.score * 100,
        accessibility: report.categories.accessibility.score * 100,
        lcpMs: report.audits["largest-contentful-paint"].numericValue,
        tbtMs: report.audits["total-blocking-time"].numericValue,
        cls: report.audits["cumulative-layout-shift"].numericValue,
        scriptBytes: resources.find((x) => x.resourceType === "script")?.transferSize || 0,
        cssBytes: resources.find((x) => x.resourceType === "stylesheet")?.transferSize || 0,
      };
      groups.set(route, [...(groups.get(route) || []), metrics]);
    }
    for (const [route, runs] of groups) {
      const median = (key) => {
        const values = runs.map((r) => r[key]).sort((a, b) => a - b);
        return Math.round(values[Math.floor(values.length / 2)] * 1000) / 1000;
      };
      records.push({
        build,
        profile,
        route,
        runs: runs.length,
        ...Object.fromEntries(Object.keys(runs[0]).map((key) => [key, median(key)])),
      });
    }
  }
}
const keys = [
  "build",
  "profile",
  "route",
  "runs",
  "performance",
  "accessibility",
  "lcpMs",
  "tbtMs",
  "cls",
  "scriptBytes",
  "cssBytes",
];
const report = [
  "# Lighthouse lab results (median)",
  "",
  "| " + keys.join(" | ") + " |",
  "| " + keys.map(() => "---").join(" | ") + " |",
  ...records.map((r) => "| " + keys.map((k) => r[k]).join(" | ") + " |"),
  "",
  "Lab TBT is not field INP. Transfer sizes are per navigation, not total build size.",
].join("\n");
console.log(report);
writeFileSync(join(root, "summary.md"), report + "\n");
writeFileSync(join(root, "summary.json"), JSON.stringify(records, null, 2) + "\n");
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import("node:fs");
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");
}
const mode = process.env.FEM_PERF_MODE || "full";
const expectedRoutes =
  mode === "quick"
    ? JSON.parse(process.env.FEM_PERF_ROUTES || "[]")
    : [
        "/",
        "/roadmap",
        "/learn/web-internet-fundamentals/understanding-the-internet-and-the-web",
        "/learn/web-internet-fundamentals/urls-domains-and-dns",
      ];
const profiles = mode === "quick" ? ["mobile"] : ["mobile", "desktop"];
const expectedRuns = mode === "quick" ? 1 : 3;
const current = records.filter((record) => record.build === "current");
if (
  !["quick", "full"].includes(mode) ||
  expectedRoutes.length === 0 ||
  current.length !== expectedRoutes.length * profiles.length ||
  profiles.some((profile) =>
    expectedRoutes.some(
      (route) =>
        !current.some(
          (record) =>
            record.profile === profile && record.route === route && record.runs === expectedRuns,
        ),
    ),
  )
) {
  process.exitCode = 1;
}
if (
  process.env.FEM_REQUIRE_BASELINE === "1" &&
  records.filter((r) => r.build === "baseline" && r.runs === 3).length !== 8
)
  process.exitCode = 1;
