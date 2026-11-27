import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const routes = {
  home: "/",
  roadmap: "/roadmap",
  chapter: "/learn/web-internet-fundamentals/understanding-the-internet-and-the-web",
  playground: "/playground",
};

const allRoutes = Object.values(routes);
const docs = /^(README|CONTRIBUTING|DESIGN-SYSTEM|MILESTONES|MILESTONE-\d{2}|AGENTS)\.md$/;

export function classify(paths, forceFull = false) {
  const full = { mode: "full", routes: allRoutes };
  if (forceFull || !Array.isArray(paths) || paths.length === 0) return full;
  const selected = new Set();
  for (const path of paths) {
    if (docs.test(path) || path.startsWith("tests/")) continue;
    if (
      path === "src/app/page.tsx" ||
      /^src\/components\/layout\/(hero-illustration|home-stats)\.tsx$/.test(path) ||
      path === "src/components/learning/home-learning.tsx"
    ) {
      selected.add(routes.home);
    } else if (
      path === "src/app/roadmap/page.tsx" ||
      path === "src/components/learning/curriculum-roadmap.tsx"
    ) {
      selected.add(routes.roadmap);
    } else if (path === "src/styles/application-shell.css" || path === "src/styles/core-pages.css") {
      allRoutes.forEach((route) => selected.add(route));
    } else if (/^content\/handbook\/[a-z0-9-]+\/(?:[a-z0-9-]+\.mdx|meta\.json)$/.test(path)) {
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
  if (
    ![base, head].every(
      (sha) => typeof sha === "string" && /^[0-9a-f]{40}$/.test(sha) && !/^0+$/.test(sha),
    )
  ) {
    return null;
  }
  // --no-renames ensures moves out of runtime paths cannot be classified as docs-only.
  const comparisonBase =
    name === "pull_request"
      ? execFileSync("git", ["merge-base", base, head], { encoding: "utf8" }).trim()
      : base;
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
  const forceFull =
    !["pull_request", "push"].includes(name) ||
    event.pull_request?.labels?.some((label) => label.name === "performance:full") ||
    isRelease;
  if (forceFull) return classify(null, true);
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
