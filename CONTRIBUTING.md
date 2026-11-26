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
