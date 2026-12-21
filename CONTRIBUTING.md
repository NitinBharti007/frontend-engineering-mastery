# Contributing to Frontend Engineering Mastery

Use Node.js 24 and pnpm 10.24.0 (the packageManager field is authoritative).
Run `pnpm install --frozen-lockfile` after the tooling setup is complete.

## Workflow

1. Create or select an issue with acceptance criteria.
2. Update main using `git pull --ff-only origin main`.
3. Create an issue-numbered branch, for example `feat/2-responsive-layout`.
4. Implement the change and review the diff.
5. Run `pnpm format:prepare`, review the formatted diff, then run `pnpm lint`, `pnpm typecheck` and `pnpm build`.
6. Use Conventional Commits, for example `feat(layout): add mobile navigation`.
7. Push the branch and open a PR against main, with `Closes #2` and test evidence.
8. Squash merge only after checks and review; delete the feature branch.

Use the approved Hybrid V2 design. Keep changes scoped, accessible, responsive and documented.
Do not commit secrets or run untrusted learner code on the application server.

## Local hooks

Husky runs lint-staged before commits and commitlint for commit messages.
The workspace recommends the Prettier extension for Visual Studio Code and Cursor and
enables format-on-save for supported source, Markdown and MDX files. Install the workspace
dependencies first so the editor uses the project's Prettier version.

Run `pnpm format:prepare` before committing. It applies Prettier and then checks the
entire repository using the same lockfile-resolved formatter as CI. Review the diff and
stage only the intended changes. Hooks are not a security boundary; do not bypass them
for routine changes.

## Formatting before remote-authored commits

Direct GitHub API or connector writes bypass Husky. Use the mandatory workflow in
[AGENTS.md](AGENTS.md) for these changes:

1. Create a temporary branch named `preflight/<topic>` from the intended base, then
   advance it to the candidate commit. Do not open a PR for the staging branch.
2. Inspect the Formatting preflight workflow for that exact commit. It installs the
   frozen lockfile without lifecycle scripts, applies Prettier, verifies the result
   and prints an exact-SHA report and patch. The run has read-only permissions.
3. If it reports PATCH_REQUIRED, review and apply the generated patch to the staging
   commit, then repeat on the new SHA. For example, in a local checkout of the
   candidate, download the matching patch and run `git apply --check formatting.patch`
   before applying it with `git apply formatting.patch`.
4. Require READY for the exact candidate SHA before promoting it to the feature
   branch or updating an open PR. The normal PR checks remain mandatory.

A successful preflight run means the report was generated, not necessarily that
the original candidate was formatted; inspect its result. Do not treat a formatted
working tree on a runner as a verified commit. The preflight never pushes changes,
requests a write token, disables formatting validation or modifies main. If staging
cannot be checked, report that limitation and keep the candidate out of review.
For an existing checkout, the local formatter path is sufficient instead.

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
performance runner and summarizer. See [docs/milestones/MILESTONE-10.md](docs/milestones/MILESTONE-10.md) for the local setup.
