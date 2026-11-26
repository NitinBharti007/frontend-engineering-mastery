# Milestone 09 — Automated testing

The original Node.js unit tests, HTTP smoke checks, configured Supabase refresh regression and PostgreSQL security workflow remain intact. Vitest adds model, synchronization and React component tests. Playwright runs Chromium against a production build with a dedicated loopback fake Supabase provider; no real credentials, emails or databases are used. Database ownership is tested separately with PostgreSQL and simulated identities.

## Local commands

- pnpm install --frozen-lockfile
- pnpm test
- pnpm test:unit
- pnpm test:coverage
- pnpm exec playwright install chromium
- pnpm test:e2e

Stop other Next.js builds/dev servers in this checkout before running browser tests. The browser fixture builds into .next, uses ports 3921 and 3922 and overrides auth environment variables only for its child processes. Restart your normal development server afterward. Reports are ignored by git. CI uploads HTML coverage, browser traces, screenshots on failure, axe results and JUnit output for 14 days. Coverage thresholds cover the three selected business-model files only, not the whole app. The browser suite runs Chromium, not every browser engine. Automated axe checks cover selected routes and WCAG tags and cannot certify accessibility. Responsive overflow checks are not comprehensive performance budgets.

Manual acceptance: confirm the normal development environment and real account flows still work, check keyboard focus and screen reader labels, mobile navigation, both themes, code execution, guest migration and account switching. Review coverage and browser reports. Real email delivery, RLS in the deployed project, real-device performance and broad browser compatibility remain separate manual/deployment checks. Do not use production credentials in fixtures.

## Workflow

Run format, lint, legacy tests, Vitest coverage, typecheck, both builds, HTTP checks, browser tests and database checks before merging. Bootstrap lockfile generation uses a temporary read-only workflow; remove it before final CI. No CodeRabbit requirement.

Browser fixtures reset synthetic sessions and progress before each account test (including retries), and the account journey checks successful write responses and rejects an authenticated cross-account mutation. Accessibility fixes keep the original WCAG tags and zero-violation assertion; the chapter ID is now readable inline instead of a low-contrast watermark.
