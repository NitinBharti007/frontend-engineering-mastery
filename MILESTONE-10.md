# Milestone 10 — Performance, accessibility and production hardening

## Lab measurements

Lighthouse CI 0.15.1 collects three navigations per route and profile (mobile and desktop): home, roadmap, published chapter and playground. Reports are local artifacts, never uploaded to a public Lighthouse server. Median budgets: performance >= 85, accessibility >= 95, LCP <= 3500 ms mobile / 2500 ms desktop, TBT <= 300 ms, CLS <= 0.1, transferred JavaScript <= 550000 bytes, CSS <= 120000 bytes. These are initial engineering gates, not measured results or field targets. Field targets remain LCP <= 2500 ms, INP <= 200 ms and CLS <= 0.1 at p75; lab TBT is not INP. Measure baseline at 36f820e and compare using the same runner, version and profiles before claiming an improvement.

Local: stop dev server; use a separate clean checkout with no real .env files for performance builds. Install frozen dependencies and Chrome, set FEM_LHCI_BIN to the absolute path of node_modules/@lhci/cli/src/cli.js, build with empty Supabase configuration, run pnpm test:performance and node scripts/performance/summarize.mjs. Reports use port 3931 and are gitignored.

## Changes

Search dialog loads on first interaction, preserving shortcut and focus. Preview execution module loads on demand. Guest polling is skipped; navigation, focus, explicit sync and storage signals continue to revalidate. Cross-tab storage events contain a random signal only, never identity or progress. The server remains authoritative. Offline pending writes remain memory-only; account switches invalidate pending operations. Browser tests exercise mobile axe scans, modal focus, reduced motion and headers. No change to RLS, session verification or database schema.

Application routes disallow framing, object embeds and foreign form actions. The preview runner is allowed only same-origin embedding and retains its existing opaque sandbox and restrictive meta CSP. This is a deliberately partial application CSP, not a strict script policy. Nonce CSP would affect static rendering, and the runner requires isolated evaluation; review a strict policy separately. HSTS belongs to the HTTPS deployment layer. Production dependency audit blocks high/critical advisories; no audit result is claimed until the workflow runs. Distributed abuse limits, service-side quota controls, full dependency audit remediation, and production email/HTTPS configuration require follow-up. No CodeRabbit.

## Acceptance

All existing CI plus Lighthouse and dependency audit must pass. Compare actual baseline and candidate reports, verify no accessibility rules were disabled, and review headers with the real application. Manual tests: search first-open and Escape, both themes, mobile drawer, keyboard and reduced motion, code execution, two-tab account sign-out/invalidation, guest/offline behavior, real Supabase login and progress, and no blocking runtime warnings. Review lab reports and document remaining field-data limitations before squash merge.
