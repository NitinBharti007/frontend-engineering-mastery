# Milestone 10 — Performance, accessibility and production hardening

## Lab measurements

Lighthouse CI 0.15.1 collects three navigations per route and profile (mobile and desktop): home, roadmap, published chapter and playground. Reports are local artifacts, never uploaded to a public Lighthouse server. Median budgets: performance >= 85, accessibility >= 95, LCP <= 3500 ms mobile / 2500 ms desktop, TBT <= 300 ms, CLS <= 0.1, transferred JavaScript <= 550000 bytes, CSS <= 120000 bytes. These are initial engineering gates, not measured results or field targets. Field targets remain LCP <= 2500 ms, INP <= 200 ms and CLS <= 0.1 at p75; lab TBT is not INP. Measure baseline at 36f820e and compare using the same runner, version and profiles before claiming an improvement.

Local: stop dev server; use a separate clean checkout with no real .env files for performance builds. Install frozen dependencies and Chrome, set FEM_LHCI_BIN to the absolute path of node_modules/@lhci/cli/src/cli.js, build with empty Supabase configuration, run pnpm test:performance and node scripts/performance/summarize.mjs. Reports use port 3931 and are gitignored.

## Changes

Search dialog loads on first interaction, preserving shortcut and focus. Preview execution module loads on demand. Guest polling is skipped; navigation, focus, explicit sync and storage signals continue to revalidate. Cross-tab storage events contain a random signal only, never identity or progress. The server remains authoritative. Offline pending writes remain memory-only; account switches invalidate pending operations. Browser tests exercise mobile axe scans, modal focus, reduced motion and headers. No change to RLS, session verification or database schema.

Application routes disallow framing, object embeds and foreign form actions. The preview runner is allowed only same-origin embedding and retains its existing opaque sandbox and restrictive meta CSP. This is a deliberately partial application CSP, not a strict script policy. Nonce CSP would affect static rendering, and the runner requires isolated evaluation; review a strict policy separately. HSTS belongs to the HTTPS deployment layer. Production dependency audit blocks high/critical advisories; no audit result is claimed until the workflow runs. Distributed abuse limits, service-side quota controls, full dependency audit remediation, and production email/HTTPS configuration require follow-up. No CodeRabbit.

## Acceptance

All existing CI plus Lighthouse and dependency audit must pass. Compare actual baseline and candidate reports, verify no accessibility rules were disabled, and review headers with the real application. Manual tests: search first-open and Escape, both themes, mobile drawer, keyboard and reduced motion, code execution, two-tab account sign-out/invalidation, guest/offline behavior, real Supabase login and progress, and no blocking runtime warnings. Review lab reports and document remaining field-data limitations before squash merge.

## Initial measured baseline and candidate (2026-11-27)

Source: [bootstrap run 45945504558](https://github.com/NitinBharti007/frontend-engineering-mastery/actions/runs/45945504558) and [report artifact](https://github.com/NitinBharti007/frontend-engineering-mastery/actions/runs/45945504558/artifacts/15175116737). Baseline commit 36f820e; candidate commit 8725ae5 with CI-generated formatting and resolved dependencies. Each row contains the median of three lab runs. Both collections and candidate assertions passed; production high/critical dependency audit exited successfully. Lint failed before the expanded browser tests; final candidate requires another CI run.

Chapter 01.01 refers to `/learn/web-internet-fundamentals/understanding-the-internet-and-the-web`.

| Build    | Profile | Route         | Runs | Performance | Accessibility | LCP (ms) | TBT (ms) | CLS | Script (bytes) | CSS (bytes) |
| -------- | ------- | ------------- | ---- | ----------- | ------------- | -------- | -------- | --- | -------------- | ----------- |
| baseline | mobile  | Home          | 3    | 98          | 100           | 2371.704 | 34.5     | 0   | 182990         | 11576       |
| baseline | mobile  | Roadmap       | 3    | 100         | 100           | 1670.613 | 41       | 0   | 180124         | 11576       |
| baseline | mobile  | Chapter 01.01 | 3    | 96          | 100           | 2773.907 | 81.692   | 0   | 189594         | 11576       |
| baseline | mobile  | Playground    | 3    | 99          | 100           | 2250.718 | 45.5     | 0   | 175666         | 11576       |
| baseline | desktop | Home          | 3    | 100         | 100           | 521.481  | 0        | 0   | 205780         | 11576       |
| baseline | desktop | Roadmap       | 3    | 100         | 96            | 500.607  | 0        | 0   | 205780         | 11576       |
| baseline | desktop | Chapter 01.01 | 3    | 100         | 100           | 558.526  | 0        | 0   | 205780         | 11576       |
| baseline | desktop | Playground    | 3    | 100         | 100           | 503.013  | 0        | 0   | 199176         | 11576       |
| current  | mobile  | Home          | 3    | 98          | 100           | 2293.085 | 32       | 0   | 187118         | 11864       |
| current  | mobile  | Roadmap       | 3    | 99          | 100           | 2264.167 | 33.5     | 0   | 183711         | 11864       |
| current  | mobile  | Chapter 01.01 | 3    | 97          | 100           | 2424.168 | 64.5     | 0   | 193488         | 11864       |
| current  | mobile  | Playground    | 3    | 98          | 100           | 2348.446 | 30       | 0   | 178978         | 11864       |
| current  | desktop | Home          | 3    | 100         | 100           | 511.723  | 0        | 0   | 210257         | 11864       |
| current  | desktop | Roadmap       | 3    | 100         | 96            | 503.973  | 0        | 0   | 210257         | 11864       |
| current  | desktop | Chapter 01.01 | 3    | 100         | 100           | 707.9    | 0        | 0   | 210257         | 11864       |
| current  | desktop | Playground    | 3    | 100         | 100           | 502.057  | 0        | 0   | 203887         | 11864       |

Interpretation: desktop performance remained 100, mobile performance stayed 97–99, and all measured CLS values were zero. Mobile TBT improved on all routes; mobile LCP improved on home and reader but regressed on roadmap and playground. Initial script transfer grew about 2% on all measured routes, and CSS grew 288 bytes. Lazy loading therefore has not demonstrated initial transfer savings. The budgets are unchanged; absolute lab gates passed, but these data do not establish a universal speedup or field performance. Re-measure after corrections and investigate the roadmap variation.

Cross-tab correction: forgetting identity invalidates an in-flight response without starting a replacement request during sign-out. Explicit navigation/revalidation can request a follow-up after the active request. Storage events request a server recheck rather than unconditionally discarding same-account queued writes; a confirmed different identity still clears old progress. Cross-tab revalidation is eventual and depends on storage/focus/navigation, not a guarantee of immediate global logout.
