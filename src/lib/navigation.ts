/** Stable routes shared by the shell, search, and later content engine. */
export const workspaceLinks = [
  { href: "/", label: "Overview", icon: "home" },
  { href: "/roadmap", label: "Learning roadmap", icon: "map", badge: "20" },
  { href: "/learn", label: "Lesson reader", icon: "book" },
  { href: "/playground", label: "Coding lab", icon: "terminal" },
  { href: "/interviews", label: "Interview prep", icon: "message" },
  { href: "/dashboard", label: "My progress", icon: "chart" },
] as const;

export const quickLinks = [
  { href: "/learn#closures", label: "Closures", icon: "code", badge: "05.04" },
  { href: "/playground#arrays", label: "Array challenges", icon: "flask" },
  { href: "/design-system", label: "Design system", icon: "palette" },
] as const;

export const headerLinks = [
  { href: "/roadmap", label: "Learn", sections: ["/roadmap", "/learn"] },
  { href: "/playground", label: "Practice", sections: ["/playground"] },
  { href: "/interviews", label: "Interview prep", sections: ["/interviews"] },
  { href: "/dashboard", label: "Progress", sections: ["/dashboard"] },
] as const;

export const modules = [
  ["Web & internet fundamentals", "DNS, HTTP, browser lifecycle"],
  ["HTML mastery", "Semantic HTML, forms, accessibility"],
  ["CSS mastery", "Layout, cascade, responsive design"],
  ["JavaScript fundamentals", "Syntax, functions, arrays, objects"],
  ["Advanced JavaScript", "Scope, closures, prototypes, memory"],
  ["Asynchronous JavaScript", "Promises, event loop, concurrency"],
  ["DOM & browser APIs", "Events, storage, workers, networking"],
  ["Problem solving & DSA", "Algorithms, data structures, logic"],
  ["Complete TypeScript", "Generics, narrowing, advanced types"],
  ["Professional development tooling", "Git, bundlers, DevTools, CI/CD"],
  ["React fundamentals", "Components, state, forms, rendering"],
  ["Advanced React", "Hooks, reconciliation, Suspense"],
  ["State management & API integration", "Server state, caching, mutations"],
  ["Next.js mastery", "App Router, rendering, caching"],
  ["UI engineering & design systems", "Components, tokens, accessibility"],
  ["Frontend testing", "Unit, integration, end-to-end"],
  ["Frontend performance", "Core Web Vitals, profiling, optimization"],
  ["Frontend security", "XSS, CSRF, CSP, authorization"],
  ["System design & architecture", "Scalable apps, patterns, trade-offs"],
  ["Senior engineer skills & interviews", "Code review, ownership, system design"],
].map(([title, description], i) => ({ id: i + 1, title, description }));

export const moduleAnchor = (id: number) => "module-" + String(id).padStart(2, "0");

export function isRouteActive(pathname: string, href: string): boolean {
  // Quick links to anchors must not duplicate the active page indicator.
  if (href.includes("#")) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export type SearchEntry = { href: string; label: string; detail: string; keywords?: string };

export const searchItems: SearchEntry[] = [
  ...workspaceLinks.map(({ href, label }) => ({ href, label, detail: "Page" })),
  ...quickLinks.map(({ href, label }) => ({ href, label, detail: "Quick access" })),
  ...modules.map(({ id, title, description }) => ({
    href: "/roadmap#" + moduleAnchor(id),
    label: title,
    detail: "Module " + String(id).padStart(2, "0") + " · " + description,
  })),
];

export function searchHandbook(query: string, chapters: SearchEntry[] = []) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return [...chapters, ...searchItems].filter(({ label, detail, keywords }) =>
    terms.every((term) =>
      (label + " " + detail + " " + (keywords ?? "")).toLowerCase().includes(term),
    ),
  );
}
