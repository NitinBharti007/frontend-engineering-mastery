# Contributing to Frontend Engineering Mastery

Use Node.js 24 and pnpm 10.24.0 (the packageManager field is authoritative).
Run `pnpm install --frozen-lockfile` after the tooling setup is complete.

## Workflow

1. Create or select an issue with acceptance criteria.
2. Update main using `git pull --ff-only origin main`.
3. Create an issue-numbered branch, for example `feat/2-responsive-layout`.
4. Implement the change and review the diff.
5. Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck` and `pnpm build`.
6. Use Conventional Commits, for example `feat(layout): add mobile navigation`.
7. Push the branch and open a PR against main, with `Closes #2` and test evidence.
8. Squash merge only after checks and review; delete the feature branch.

Use the approved Hybrid V2 design. Keep changes scoped, accessible, responsive and documented.
Do not commit secrets or run untrusted learner code on the application server.

## Local hooks

Husky runs lint-staged before commits and commitlint for commit messages.
CI repeats the repository-wide checks; hooks are not a security boundary.
Use `pnpm format` to format the repository. Do not bypass checks for routine changes.

## Initial setup PR

The initial tooling PR must install the development dependencies locally and regenerate the lockfile before merging.
Add package scripts for prepare, format, format:check and typecheck, then format the baseline and push the result.

## Performance checks

The Performance and security workflow runs on every PR and main push. The dependency audit always
runs. The lighthouse job records its scope before doing any audit work:

- Skip for known root documentation and test-only changes.
- Quick: one mobile navigation per selected representative route, using the existing budgets.
  Shared shell/core CSS checks all four representative routes; curriculum content checks the
  existing published reader and roadmap. New chapter URLs are covered separately by route tests.
- Full: three navigations per route on both mobile and desktop (24 total). This is the default for
  unknown paths, tooling, dependencies, global tokens, runtime architecture and failed detection.

Use the `performance:full` PR label for major UI redesigns or releases. Adding or removing the label
triggers the workflow again. A release-prefixed commit on main also requests the full suite.
Before major production releases, run the full suite against the exact candidate; do not rely on
a prior quick result. Manual workflow dispatch and the weekly Monday 02:30 UTC run use full mode.
The weekly run is scheduled for 08:00 IST and GitHub may delay scheduled jobs.

The required check name stays `lighthouse`; a skip is recorded in its job summary and is not a
measured performance result. Quick checks are noisier than three-run medians. The full suite
remains the authoritative lab comparison. No changes to budgets, security audit or other CI jobs.

Local `pnpm test:performance` defaults to full mode. For quick runs set `FEM_PERF_MODE=quick`
and `FEM_PERF_ROUTES` to a JSON array of representative route paths before running the existing
performance runner and summarizer. See [MILESTONE-10.md](MILESTONE-10.md) for the local setup.
