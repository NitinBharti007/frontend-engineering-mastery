export const phases = [
  {
    name: "Web foundations",
    ids: [1, 2, 3],
    icon: "globe",
    dates: "Nov 27–30",
    weeks: "3 weeks",
  },
  {
    name: "JavaScript engineering",
    ids: [4, 5, 6, 7, 8],
    icon: "code",
    dates: "Dec 1–10",
    weeks: "6 weeks",
  },
  {
    name: "TypeScript & tooling",
    ids: [9, 10],
    icon: "terminal",
    dates: "Dec 11–13",
    weeks: "3 weeks",
  },
  {
    name: "React engineering",
    ids: [11, 12, 13],
    icon: "layers",
    dates: "Dec 14–20",
    weeks: "5 weeks",
  },
  {
    name: "Next.js & UI engineering",
    ids: [14, 15],
    icon: "box",
    dates: "Dec 21–24",
    weeks: "4 weeks",
  },
  {
    name: "Production engineering",
    ids: [16, 17, 18],
    icon: "shield",
    dates: "Dec 25–28",
    weeks: "3 weeks",
  },
  {
    name: "Architecture & senior skills",
    ids: [19, 20],
    icon: "spark",
    dates: "Dec 29–31",
    weeks: "4 weeks",
  },
] as const;

export const studyTasks = [
  ["Theory and mental models", "60 min", "20 min"],
  ["Syntax and hands-on coding", "90 min", "30 min"],
  ["Logic and problem solving", "60 min", "20 min"],
  ["Real-world implementation", "60 min", "20 min"],
  ["Interview practice", "30 min", "10 min"],
  ["Revision and assessment", "30 min", "10 min"],
] as const;

export const topics = ["All", "JavaScript", "React", "Architecture", "Security"] as const;

export const questions = [
  {
    id: 1,
    topic: "JavaScript",
    level: "Fundamental",
    q: "What is the difference between let, const and var?",
    a: "let and const are block-scoped; var is function-scoped (or global in a classic script). const prevents reassignment of its binding, not mutation of an object. let and const are subject to the temporal dead zone.",
  },
  {
    id: 2,
    topic: "JavaScript",
    level: "Intermediate",
    q: "Why can a closure retain a variable after the outer function returns?",
    a: "A function retains access to the lexical environment in which it was created. As long as the closure remains reachable, the required bindings remain accessible.",
  },
  {
    id: 3,
    topic: "React",
    level: "Intermediate",
    q: "Why might a React effect observe a stale value?",
    a: "Each render has its own props and state snapshot. An effect or callback may close over an older snapshot. Use correct dependencies, functional updates, or another appropriate pattern based on the intended behavior.",
  },
  {
    id: 4,
    topic: "Architecture",
    level: "Senior scenario",
    q: "How would you design a dashboard with 100,000 records?",
    a: "Start with the user needs and performance budget. Consider server-side filtering, sorting and pagination, virtualization for visible rows, appropriate caching, cancellation, accessible tables, and measurements under realistic network conditions.",
  },
  {
    id: 5,
    topic: "Security",
    level: "Senior scenario",
    q: "Is hiding an admin button enough to enforce authorization?",
    a: "No. Client-side hiding improves UX but cannot enforce access. The server must authenticate the user and authorize each sensitive operation and resource, including tenant boundaries.",
  },
  {
    id: 6,
    topic: "React",
    level: "Senior scenario",
    q: "How would you investigate a slow React interaction?",
    a: "Reproduce the issue, establish a baseline, and profile using browser performance tools and React Profiler. Separate network, JavaScript, layout and rendering costs; make targeted changes and measure again.",
  },
] as const;

export const formatNumber = (n: number) => String(n).padStart(2, "0");
