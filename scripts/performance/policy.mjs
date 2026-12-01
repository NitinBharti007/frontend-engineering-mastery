import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const routes = {
  home: "/",
  roadmap: "/roadmap",
  chapter: "/learn/web-internet-fundamentals/understanding-the-internet-and-the-web",
  interactiveChapter: "/learn/web-internet-fundamentals/urls-domains-and-dns",
};

const allRoutes = Object.values(routes);
const docs = /^(README|CONTRIBUTING|DESIGN-SYSTEM|MILESTONES|MILESTONE-\d{2}|AGENTS)\.md$/;
const homePaths = [
  "src/app/page.tsx",
  "src/components/layout/hero-illustration.tsx",
  "src/components/layout/home-stats.tsx",
  "src/components/learning/home-learning.tsx",
];
const roadmapPage = "src/app/roadmap/page.tsx";
const roadmapComponent = "src/components/learning/curriculum-roadmap.tsx";
const sharedStyles = ["src/styles/application-shell.css", "src/styles/core-pages.css"];
const chapterPath = /^content\/handbook\/[a-z0-9-]+\/(?:[a-z0-9-]+\.mdx|meta\.json)$/;

export function classify(paths, forceFull = false) {
  const full = { mode: "full", routes: allRoutes };
  if (forceFull || !Array.isArray(paths) || paths.length === 0) return full;
  const selected = new Set();
  for (const path of paths) {
    if (docs.test(path) || path.startsWith("tests/")) continue;
    if (homePaths.includes(path)) {
      selected.add(routes.home);
    } else if (path === roadmapPage || path === roadmapComponent) {
      selected.add(routes.roadmap);
    } else if (sharedStyles.includes(path)) {
      allRoutes.forEach((route) => selected.add(route));
    } else if (chapterPath.test(path)) {
      selected.add(routes.chapter);
      selected.add(routes.roadmap);
    } else {
      return full;
    }
  }
  if (selected.size === 0) return { mode: "skip", routes: [] };
  return { mode: "quick", routes: [...selected].sort() };
}

function changedPaths(event, name) {
  let base;
  let head;
  if (name === "pull_request") {
    base = event.pull_request.base.sha;
    head = event.pull_request.head.sha;
  } else if (name === "push") {
    base = event.before;
    head = event.after;
  } else {
    return null;
  }
  const validSha = (sha) => {
    if (typeof sha !== "string") return false;
    return /^[0-9a-f]{40}$/.test(sha) && !/^0+$/.test(sha);
  };
  if (![base, head].every(validSha)) return null;
  // --no-renames ensures moves out of runtime paths cannot be classified as docs-only.
  let comparisonBase = base;
  if (name === "pull_request") {
    const mergeBaseArgs = ["merge-base", base, head];
    comparisonBase = execFileSync("git", mergeBaseArgs, { encoding: "utf8" }).trim();
  }
  const args = ["diff", "--name-only", "--no-renames", "-z", comparisonBase, head];
  const output = execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });
  return output.split("\0").filter(Boolean);
}

export function resolvePolicy(event, name, getPaths = changedPaths) {
  const release = (commit) => /^release(?:\(|:|!)/i.test(commit.message || "");
  const isRelease = name === "push" && event.commits?.some(release);
  const labels = event.pull_request?.labels;
  const hasFullLabel = labels?.some((label) => label.name === "performance:full");
  const automatic = ["pull_request", "push"].includes(name);
  if (!automatic || hasFullLabel || isRelease) return classify(null, true);
  try {
    return classify(getPaths(event, name));
  } catch {
    return classify(null, true);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let policy;
  try {
    const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
    policy = resolvePolicy(event, process.env.GITHUB_EVENT_NAME);
  } catch {
    policy = classify(null, true);
  }
  console.log(JSON.stringify(policy));
}
