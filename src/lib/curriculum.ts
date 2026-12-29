/** Stable publication IDs and URLs. Titles can evolve without changing chapter identity. */
export const moduleSlugs = [
  "web-internet-fundamentals",
  "html-mastery",
  "css-mastery",
  "javascript-fundamentals",
  "advanced-javascript",
  "asynchronous-javascript",
  "dom-browser-apis",
  "problem-solving-dsa",
  "typescript",
  "professional-tooling",
  "react-fundamentals",
  "advanced-react",
  "state-management-api-integration",
  "nextjs-mastery",
  "ui-design-systems",
  "frontend-testing",
  "frontend-performance",
  "frontend-security",
  "system-design-architecture",
  "senior-engineer-skills-interviews",
] as const;

export const volumes = [
  {
    id: 1,
    title: "Web, HTML & CSS",
    moduleIds: [1, 2, 3],
  },
  {
    id: 2,
    title: "JavaScript engineering",
    moduleIds: [4, 5, 6, 7],
  },
  {
    id: 3,
    title: "TypeScript & problem solving",
    moduleIds: [8, 9, 10],
  },
  {
    id: 4,
    title: "React engineering",
    moduleIds: [11, 12, 13],
  },
  {
    id: 5,
    title: "Next.js & modern frontend",
    moduleIds: [14, 15],
  },
  {
    id: 6,
    title: "Testing, performance & security",
    moduleIds: [16, 17, 18],
  },
  {
    id: 7,
    title: "Architecture & senior engineering",
    moduleIds: [19],
  },
  {
    id: 8,
    title: "Interviews & projects",
    moduleIds: [20],
  },
] as const;

export type Chapter = {
  id: string;
  moduleId: number;
  slug: string;
  title: string;
  minutes: number;
};

export const chapters: readonly Chapter[] = [
  {
    id: "01.01",
    moduleId: 1,
    slug: "understanding-the-internet-and-the-web",
    title: "Understanding the Internet and the Web",
    minutes: 20,
  },
  {
    id: "01.02",
    moduleId: 1,
    slug: "urls-domains-and-dns",
    title: "URLs, Domains and DNS",
    minutes: 18,
  },
  {
    id: "01.03",
    moduleId: 1,
    slug: "http-https-and-connection-lifecycle",
    title: "HTTP, HTTPS and the Connection Lifecycle",
    minutes: 45,
  },
  {
    id: "09.01",
    moduleId: 9,
    slug: "introduction-to-typescript",
    title: "Introduction to TypeScript and Why It Exists",
    minutes: 75,
  },
  {
    id: "09.02",
    moduleId: 9,
    slug: "typescript-setup-compiler-and-foundational-types",
    title: "TypeScript Setup, Compiler and Foundational Types",
    minutes: 95,
  },
  {
    id: "09.03",
    moduleId: 9,
    slug: "designing-real-application-data",
    title: "Designing Real Application Data with TypeScript",
    minutes: 95,
  },
  {
    id: "09.04",
    moduleId: 9,
    slug: "safe-functions-narrowing-and-application-states",
    title: "Safe Functions, Narrowing and Application States",
    minutes: 95,
  },
  {
    id: "19.01",
    moduleId: 19,
    slug: "introduction-to-frontend-system-design",
    title: "Introduction to Frontend System Design",
    minutes: 60,
  },
  {
    id: "19.02",
    moduleId: 19,
    slug: "requirements-constraints-and-capacity-estimation",
    title: "Requirements, Constraints and Capacity Estimation",
    minutes: 75,
  },
  {
    id: "19.03",
    moduleId: 19,
    slug: "application-architecture-boundaries-and-patterns",
    title: "Application Architecture, Boundaries and Patterns",
    minutes: 100,
  },
  {
    id: "19.04",
    moduleId: 19,
    slug: "state-ownership-and-client-data-flow",
    title: "State Ownership and Client Data Flow",
    minutes: 90,
  },
  {
    id: "19.05",
    moduleId: 19,
    slug: "data-modeling-normalization-and-contracts",
    title: "Data Modeling, Normalization and Contracts",
    minutes: 90,
  },
  {
    id: "19.06",
    moduleId: 19,
    slug: "api-design-and-client-server-integration",
    title: "API Design and Client–Server Integration",
    minutes: 120,
  },
  {
    id: "19.07",
    moduleId: 19,
    slug: "fetching-concurrency-and-resilience",
    title: "Fetching, Concurrency and Resilience",
    minutes: 120,
  },
  {
    id: "19.08",
    moduleId: 19,
    slug: "caching-and-invalidation",
    title: "Caching and Invalidation",
    minutes: 135,
  },
  {
    id: "19.09",
    moduleId: 19,
    slug: "mutations-and-consistency",
    title: "Mutations and Consistency",
    minutes: 150,
  },
  {
    id: "19.10",
    moduleId: 19,
    slug: "rendering-routing-and-navigation",
    title: "Rendering, Routing and Navigation",
    minutes: 150,
  },
  {
    id: "19.11",
    moduleId: 19,
    slug: "browser-rendering-and-performance",
    title: "Browser Rendering and Performance",
    minutes: 150,
  },
  {
    id: "19.12",
    moduleId: 19,
    slug: "resource-delivery-and-scaling",
    title: "Resource Delivery and Scaling",
    minutes: 160,
  },
  {
    id: "19.13",
    moduleId: 19,
    slug: "large-datasets-and-virtualization",
    title: "Large Datasets and Virtualization",
    minutes: 170,
  },
  {
    id: "19.14",
    moduleId: 19,
    slug: "ui-architecture-and-design-systems",
    title: "UI Architecture and Design Systems",
    minutes: 180,
  },
  {
    id: "19.15",
    moduleId: 19,
    slug: "accessibility-and-inclusive-experiences",
    title: "Accessibility and Inclusive Experiences",
    minutes: 180,
  },
  {
    id: "19.16",
    moduleId: 19,
    slug: "internationalization-and-localization",
    title: "Internationalization and Localization",
    minutes: 180,
  },
  {
    id: "19.17",
    moduleId: 19,
    slug: "authentication-authorization-security-and-privacy",
    title: "Authentication, Authorization, Security and Privacy",
    minutes: 180,
  },
  {
    id: "19.18",
    moduleId: 19,
    slug: "real-time-systems",
    title: "Real-Time Systems",
    minutes: 180,
  },
  {
    id: "19.19",
    moduleId: 19,
    slug: "offline-first-and-progressive-web-applications",
    title: "Offline-First and Progressive Web Applications",
    minutes: 180,
  },
  {
    id: "19.20",
    moduleId: 19,
    slug: "files-media-and-streaming",
    title: "Files, Media and Streaming",
    minutes: 180,
  },
  {
    id: "19.21",
    moduleId: 19,
    slug: "testing-and-quality-strategy",
    title: "Testing and Quality Strategy",
    minutes: 180,
  },
  {
    id: "19.22",
    moduleId: 19,
    slug: "observability-and-production-diagnostics",
    title: "Observability and Production Diagnostics",
    minutes: 180,
  },
  {
    id: "19.23",
    moduleId: 19,
    slug: "feature-flags-rollouts-and-experimentation",
    title: "Feature Flags, Rollouts and Experimentation",
    minutes: 180,
  },
  {
    id: "19.24",
    moduleId: 19,
    slug: "shipping-and-evolving-systems",
    title: "Shipping and Evolving Systems",
    minutes: 180,
  },
  {
    id: "19.25",
    moduleId: 19,
    slug: "autocomplete-and-search",
    title: "Autocomplete and Search",
    minutes: 180,
  },
  {
    id: "19.26",
    moduleId: 19,
    slug: "social-feed",
    title: "Social Feed",
    minutes: 180,
  },
  {
    id: "19.27",
    moduleId: 19,
    slug: "messaging-application",
    title: "Messaging Application",
    minutes: 180,
  },
  {
    id: "19.28",
    moduleId: 19,
    slug: "large-analytics-dashboard",
    title: "Large Analytics Dashboard",
    minutes: 180,
  },
  {
    id: "19.29",
    moduleId: 19,
    slug: "ecommerce-and-checkout",
    title: "E-Commerce and Checkout",
    minutes: 180,
  },
  {
    id: "19.30",
    moduleId: 19,
    slug: "collaborative-editor-and-capstone-review",
    title: "Collaborative Editor and Capstone Review",
    minutes: 180,
  },
  {
    id: "19.31",
    moduleId: 19,
    slug: "complex-forms-and-workflow-systems",
    title: "Complex Forms and Workflow Systems",
    minutes: 180,
  },
  {
    id: "19.32",
    moduleId: 19,
    slug: "browser-interoperability-and-embedded-experiences",
    title: "Browser Interoperability and Embedded Experiences",
    minutes: 180,
  },
  {
    id: "19.33",
    moduleId: 19,
    slug: "reusable-component-systems-and-low-level-design",
    title: "Reusable Component Systems and Low-Level Design",
    minutes: 180,
  },
  {
    id: "19.34",
    moduleId: 19,
    slug: "collaborative-task-board",
    title: "Collaborative Task Board",
    minutes: 180,
  },
  {
    id: "19.35",
    moduleId: 19,
    slug: "multi-tenant-workspace-and-entitlements",
    title: "Multi-Tenant Workspace and Entitlements",
    minutes: 180,
  },
  {
    id: "19.36",
    moduleId: 19,
    slug: "file-explorer-and-resumable-transfers",
    title: "File Explorer and Resumable Transfers",
    minutes: 180,
  },
  {
    id: "19.37",
    moduleId: 19,
    slug: "streaming-ai-chat-interface",
    title: "Streaming AI Chat Interface",
    minutes: 180,
  },
  {
    id: "19.38",
    moduleId: 19,
    slug: "high-level-architecture-and-production-capstone",
    title: "High-Level Architecture and Production Capstone",
    minutes: 210,
  },
];

export function chapterHref(chapter: Chapter): string {
  return "/learn/" + moduleSlugs[chapter.moduleId - 1] + "/" + chapter.slug;
}

export function chaptersForModule(moduleId: number) {
  return chapters.filter((chapter) => chapter.moduleId === moduleId);
}

export function adjacentChapters(id: string) {
  const index = chapters.findIndex((chapter) => chapter.id === id);
  if (index < 0) return { previous: undefined, next: undefined };
  const chapter = chapters[index];
  const previous = chapters[index - 1];
  const next = chapters[index + 1];
  return {
    previous: previous?.moduleId === chapter.moduleId ? previous : undefined,
    next: next?.moduleId === chapter.moduleId ? next : undefined,
  };
}
