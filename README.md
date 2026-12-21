# Frontend Engineering Mastery

**Learn how the frontend works, from your first web page to production-ready engineering.**

Frontend Engineering Mastery is a free-to-explore, interactive learning platform and an evolving curriculum for developers who want to **understand**, **build**, **debug**, and **design** modern web applications. Instead of memorizing definitions, learners explore clear explanations, real-life scenarios, visual diagrams, guided experiments, practical code, and knowledge checks.

**Live platform:** https://frontend-engineering-mastery.vercel.app/

> **Work in progress:** The platform is live and the curriculum is being published chapter by chapter. The [coverage map](docs/curriculum/CURRICULUM-COVERAGE.md) describes the full learning plan, **not** a claim that all topics are already available.

## Why this project exists

Frontend development is more than learning a framework. A strong frontend engineer understands how browsers and networks work, how to build accessible interfaces, how to write maintainable JavaScript and TypeScript, how React applications behave, and how to design systems that remain reliable as products grow.

This project connects those skills into **one structured learning journey**, with practical examples that explain _what happens, why it happens, and what changes when you interact_.

## Who is it for?

- **Beginners** who want a clear path instead of disconnected tutorials.
- **Frontend developers** who want to strengthen fundamentals and progress toward advanced engineering.
- **React and TypeScript learners** who want to connect language features to real applications.
- **Developers preparing for interviews** who want to practice architectural decisions and trade-offs.
- **Self-paced learners** who prefer experimenting, checking understanding, and revisiting concepts.

You can follow the phases in order or use published chapters as a reference. Some chapters build on prerequisites from earlier phases.

## What you can do on the platform

| Learning experience                                      | Why it helps                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------------- |
| Structured modules and chapters                          | Know what to study next and how concepts connect.                |
| Beginner-friendly explanations and practical examples    | Understand the reasoning, not only the final answer.             |
| Interactive experiments and guided simulations           | Change inputs, observe outcomes, and learn why behavior changes. |
| Diagrams, illustrations, and carefully chosen references | Make invisible browser and system behavior easier to visualize.  |
| Knowledge checks and hands-on tasks                      | Test understanding and find gaps before moving on.               |
| Learning progress and revision                           | Return to published lessons and track completed work.            |
| Responsive, accessible reading experience                | Study across desktop, tablet, and mobile devices.                |

Interactive examples are educational models. They do not automatically reproduce every behavior of a production service. Visuals and external videos are added where they genuinely improve understanding; videos are not a requirement for every chapter.

## Learning roadmap: from fundamentals to mastery

The curriculum is organized into **eight progressive volumes, 20 modules**, and practical checkpoints. The volumes are learning phases, **not eight separate products**.

| Phase                                        | Learning area                                                                        | What you build toward                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| **01 · Web foundations**                     | Internet and web fundamentals, HTML, CSS                                             | Understand how websites load and create responsive, semantic interfaces.            |
| **02 · JavaScript engineering**              | JavaScript fundamentals, advanced JavaScript, asynchronous programming, browser APIs | Build reliable interactive behavior and reason about the browser runtime.           |
| **03 · TypeScript and problem solving**      | Data structures and algorithms, TypeScript, professional development tooling         | Write safer code, solve problems, and work with professional development workflows. |
| **04 · React engineering**                   | React fundamentals, advanced React, state and data management                        | Design reusable, predictable interfaces and manage complex application state.       |
| **05 · Next.js and modern frontend**         | Next.js mastery, UI engineering and design systems                                   | Build complete applications and reusable, accessible UI systems.                    |
| **06 · Quality, performance and security**   | Frontend testing, frontend performance, frontend security                            | Verify behavior, optimize user experience and protect applications.                 |
| **07 · Architecture and senior engineering** | System design and architecture                                                       | Design reliable, scalable frontend systems and explain trade-offs.                  |
| **08 · Interviews and projects**             | Senior engineer skills, interviews and applied projects                              | Bring the skills together in practical work and technical discussions.              |

This table summarizes the **intended journey**, not the availability of every lesson. For the precise module-by-module syllabus, see the [curriculum coverage map](docs/curriculum/CURRICULUM-COVERAGE.md).

### Current curriculum focus

The frontend system design track uses a continuing **TaskSpace** scenario to connect architecture decisions to a realistic product. Chapters progress from understanding requirements and browser behavior to data fetching, caching, mutations, rendering, performance, security, and real-time systems.

As of **21 December 2026**, **18 of 38** planned Module 19 chapters have been published, including Chapter 19.18, _Real-Time Systems_. Other modules and later chapters remain part of the roadmap. Publication status is determined by the application's chapter registry, not by this README.

## How a lesson works

1. **Understand the problem:** Start with a familiar situation and clear learning goals.
2. **See the explanation:** Learn the concept in plain language with diagrams or code where useful.
3. **Interact and observe:** Try an experiment, change an input, and read what happened and why.
4. **Apply it:** Connect the idea to React, TypeScript, browser behavior, or an architectural decision.
5. **Check and revise:** Answer knowledge checks and revisit gaps before moving on.

For example, in the real-time systems chapter, you can compare polling, Server-Sent Events and WebSockets, replay duplicate events, simulate a connection failure, and see how recovery strategies affect the displayed state.

## Technology behind the platform

The learning product itself is built with **Next.js App Router, React, TypeScript, Fumadocs/MDX, Tailwind CSS, and Supabase**. Quality tooling includes **pnpm, ESLint, Prettier, Vitest, Playwright, accessibility checks, and GitHub Actions**. The application is deployed on **Vercel**.

These technologies power the platform; they are **not** the limits of the curriculum. The goal is broad frontend engineering mastery, not a tutorial about this repository's particular stack.

## Run locally

**Requirements:** Node.js **24.x**, pnpm **10.24.0**, and Git.

```bash
git clone https://github.com/NitinBharti007/frontend-engineering-mastery.git
cd frontend-engineering-mastery
pnpm install --frozen-lockfile
pnpm dev
```

Visit **http://localhost:3000**. For features that use connected services, configure environment variables according to [`.env.example`](.env.example); never commit secrets.

### Verify your changes

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:unit
pnpm build
```

For browser tests, install Playwright's required browsers and run `pnpm test:e2e`. CI also validates browser accessibility, security and performance requirements. See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) for the required review and merge workflow.

## Project structure

```text
src/                 Application and learning components
content/handbook/    Published learning chapters (MDX)
docs/
  curriculum/        Curriculum plan and lesson standards
  milestones/        Historical platform milestones and roadmap
  design/            Design-system and UI decisions
tests/               Model, unit, browser and accessibility tests
scripts/             Engineering and quality tooling
```

The repository root retains only essential entry points, tooling configuration and source directories. Historical documentation stays available under `docs/` rather than being deleted.

## Documentation and contribution

- [Documentation index](docs/README.md) — where to find project records.
- [Curriculum coverage](docs/curriculum/CURRICULUM-COVERAGE.md) — the complete **planned** scope.
- [Curriculum authoring standard](docs/curriculum/CURRICULUM-STANDARD.md) — how lessons and interactions should teach.
- [System design curriculum](docs/curriculum/SYSTEM-DESIGN-CURRICULUM.md) — detailed Module 19 progression.
- [Milestones](docs/milestones/MILESTONES.md) — platform development history.
- [Contributing](CONTRIBUTING.md) — checks, review, and collaboration expectations.

**Guiding principle:** Every chapter should help a learner explain a concept, predict what happens, test it, and use it in a real frontend engineering decision.
