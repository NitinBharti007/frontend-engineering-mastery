# Frontend Engineering Mastery — milestones and roadmap

Last updated: 2026-12-01.

This file is the central index of the project milestones. Individual milestone reports contain the
implementation details and acceptance checks. Platform completion does not mean curriculum completion.

## Phase 1 — platform development

All eleven platform milestones are implemented on main. Status refers to the delivered scope, not
a claim that every historical manual check or production hardening task was independently verified.

| Milestone          | Scope                                                        | Status    | Main commit | Issue / PR | Documentation                               |
| ------------------ | ------------------------------------------------------------ | --------- | ----------- | ---------- | ------------------------------------------- |
| 01                 | Next.js project initialization                               | Completed | `f4ecd0d`   | —          | See below                                   |
| 02                 | Hybrid V2 design system and theme support                    | Completed | `15b9135`   | —          | [Design system](../design/DESIGN-SYSTEM.md) |
| Tooling checkpoint | Professional development workflow and CI before milestone 03 | Completed | `62fdef8`   | #1 / #10   | [Contributing](../../CONTRIBUTING.md)       |
| 03                 | Responsive application shell and navigation                  | Completed | `fc36c10`   | #2 / #13   | [Report](MILESTONE-03.md)                   |
| 04                 | Core learning platform pages                                 | Completed | `d0708d3`   | #3 / #14   | [Report](MILESTONE-04.md)                   |
| 05                 | Fumadocs and MDX content engine                              | Completed | `6413018`   | #4 / #15   | [Report](MILESTONE-05.md)                   |
| 06                 | Interactive learning components                              | Completed | `9082b49`   | #5 / #18   | [Report](MILESTONE-06.md)                   |
| 07                 | Optional Supabase authentication                             | Completed | `4ffb725`   | #6 / #19   | [Report](MILESTONE-07.md)                   |
| 08                 | Learning progress synchronization and RLS                    | Completed | `13d1b43`   | #7 / #20   | [Report](MILESTONE-08.md)                   |
| 09                 | Automated testing and accessibility                          | Completed | `36f820e`   | #8 / #21   | [Report](MILESTONE-09.md)                   |
| 10                 | Performance and security hardening                           | Completed | `6a11ca3`   | #22 / #23  | [Report](MILESTONE-10.md)                   |
| 11                 | Vercel production deployment                                 | Completed | `1821ca3`   | #9 / #24   | [Report](MILESTONE-11.md)                   |

### Milestone 01 — project initialization

The initial Create Next App commit established the App Router project, TypeScript, pnpm workspace
and lockfile, ESLint, root layout, global CSS and starter homepage. This was the foundation for the
later learning platform. The historical commit is
[`f4ecd0d`](https://github.com/NitinBharti007/frontend-engineering-mastery/commit/f4ecd0d).
No separate milestone report or issue was found in the repository history.

### Milestone 02 — Hybrid V2 design foundation

The next commit introduced semantic design tokens, light/dark/system themes, reusable UI primitives,
a component gallery at /design-system, and class composition utilities. The design system uses
custom primitives and shadcn-style semantic tokens, not generated shadcn components. The original
[DESIGN-SYSTEM.md](../design/DESIGN-SYSTEM.md) contains scope and acceptance checks. Historical commit:
[`15b9135`](https://github.com/NitinBharti007/frontend-engineering-mastery/commit/15b9135).

### Development tooling checkpoint

Issue #1 and PR #10 established the professional development workflow before milestone 03. This
checkpoint is not a separate numbered platform milestone. See [CONTRIBUTING.md](../../CONTRIBUTING.md).

### Additional fixes and release evidence

- Issue #16 / PR #17 fixed chapter URL parameter access under Suspense while preserving Cache
  Components. Main commit: `134c456`.
- Milestone 11 candidate `3aa285f` passed five CI jobs, 68 automated tests (33 unit, 15 component,
  20 end-to-end), and the configured Lighthouse and high/critical dependency audit gates.
- PR #24 was squash merged as `1821ca3`. Issue #9 was closed based on owner-confirmed production
  acceptance on 2026-11-27.
- Production: [frontend-engineering-mastery.vercel.app](https://frontend-engineering-mastery.vercel.app).
- Independent post-merge Vercel inspection was unavailable due to workspace access. Custom SMTP,
  distributed signup abuse controls, live monitoring and full CSP hardening remain follow-up work.
  Do not equate lab performance scores with real-user Core Web Vitals.

## Phase 2 — curriculum development

The committed curriculum registry is [src/lib/curriculum.ts](src/lib/curriculum.ts). It contains
20 modules grouped into eight volumes, with nine published chapters: three in Module 01 and six in
Module 19.

| Volume | Title                             | Modules |
| ------ | --------------------------------- | ------- |
| 01     | Web, HTML & CSS                   | 1–3     |
| 02     | JavaScript engineering            | 4–7     |
| 03     | TypeScript & problem solving      | 8–10    |
| 04     | React engineering                 | 11–13   |
| 05     | Next.js & modern frontend         | 14–15   |
| 06     | Testing, performance & security   | 16–18   |
| 07     | Architecture & senior engineering | 19      |
| 08     | Interviews & projects             | 20      |

### Milestone 12 — web and internet fundamentals

Status: temporarily paused (issue #39 remains open). Resume after Module 19. Follow the
[chapter authoring standard](../curriculum/CURRICULUM-STANDARD.md) and [coverage map](../curriculum/CURRICULUM-COVERAGE.md).
Platform milestones and learning phases are distinct.

| Chapter | Topic                                    | Status    |
| ------- | ---------------------------------------- | --------- |
| 01.01   | Understanding the Internet and the Web   | Published |
| 01.02   | URLs, Domains and DNS                    | Published |
| 01.03   | HTTP, HTTPS and the Connection Lifecycle | Published |
| 01.04   | HTTP methods, headers and status codes   | Proposed  |
| 01.05   | How browsers render websites             | Proposed  |
| 01.06   | Cookies, sessions and browser storage    | Proposed  |
| 01.07   | Same-origin policy and CORS              | Proposed  |
| 01.08   | Caching, CDNs and proxies                | Proposed  |
| 01.09   | Browser DevTools and network debugging   | Proposed  |
| 01.10   | Practical project and module assessment  | Proposed  |

Establish reusable chapter authoring standards before adding new chapters. Each chapter should
include learning objectives, technically accurate explanations, practical examples, appropriate
interactive exercises, misconceptions, assessment and interview practice. Preserve stable chapter
IDs, accessible UI, guest learning and account-scoped progress.

The first review batch expands the two existing chapters without changing their stable IDs or URLs.
Chapter 01.03 was merged in PR #44; optional videos were added in PR #46. The remaining seven
chapters and module acceptance are pending. Resume with Chapter 01.04 after Milestone 13.

### Milestone 13 — frontend system design and architecture

Status: paused for Milestone 14 (issue #47 remains open). Keep the original volume order, stable
chapter IDs, study tracks and existing progress intact. The
[system design curriculum](../curriculum/SYSTEM-DESIGN-CURRICULUM.md) defines 38 chapters and acceptance criteria.
Chapters 19.01–19.06 are published; resume at 19.07 after the redesign. Remaining chapters and the
final assessment are planned, not published. Close the milestone only after every chapter and
module acceptance pass.

### Milestone 14 — documentation UI/UX redesign

Status: in progress ([issue #56](https://github.com/NitinBharti007/frontend-engineering-mastery/issues/56)).
Deliver the documentation reader foundation, Fumadocs UI compatibility proof, navigation,
reusable components, interactive labs, remaining platform pages and production acceptance in
reviewable batches. See [UI-REDESIGN.md](../design/UI-REDESIGN.md). Preserve all existing content, URLs,
progress IDs, authentication and security/performance gates.

## Maintaining this file

- Update this index when a milestone is planned, started or completed.
- Keep detailed acceptance criteria and test evidence in the relevant milestone report and GitHub issue.
- Record actual PR numbers, commits and validation results after verification.
- Use issue-numbered branches, required CI checks and reviewed squash merges.
- Keep operational hardening separate from curriculum delivery. Never commit credentials.
