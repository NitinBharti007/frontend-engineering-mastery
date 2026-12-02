<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Mandatory formatting preflight for every change

Use the repository's lockfile-resolved Prettier and configuration; never guess its output.
Before a local Git commit, run `pnpm install --frozen-lockfile` when dependencies are not
installed, then `pnpm format:prepare`. Review and stage the formatted files. Husky and
lint-staged also format staged files automatically. Never bypass the hooks or change the
formatter/CI configuration to conceal a formatting failure.

GitHub API, browser and connector-authored commits do not execute local hooks. If the exact
locked formatter cannot be executed before creating the Git object, use a temporary branch
under `preflight/`. Push the candidate there first (create the staging ref from the base,
then advance it to the candidate). Do not open a pull request or update an existing PR branch
with an unchecked candidate. The read-only **Formatting preflight** workflow runs the same
formatter and check and reports `FORMAT_PREFLIGHT_SHA` and `FORMAT_PREFLIGHT_RESULT`.
A successful workflow alone is not sufficient: require `READY` for the exact candidate SHA.
If the result is `PATCH_REQUIRED`, inspect and apply the generated diff on the staging
branch, verify the original hunk context, and rerun preflight on the new commit. Do not
copy a patch from another SHA. Promote only the verified candidate to the real feature
branch and then run normal CI. Delete the temporary branch after promotion when safe.

The staging branch may contain an unformatted draft; the review branch must not. If neither
the locked formatter nor the remote preflight is available, report the blocker rather than
claiming formatting was verified. CI still checks the complete committed tree; no skipped
checks, ignored chapter paths, write-enabled formatter bots, or automatic changes to main.

For chapters this includes all MDX, interactive components, models, tests, registry entries,
metadata and documentation. Review MDX semantics too: an automatically formatted file can
still contain an invalid expression or an unintended Markdown list.
