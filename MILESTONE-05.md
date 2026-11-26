# Milestone 05 — Fumadocs & MDX content engine

## Scope

- Preserve the Hybrid V2 shell, colors, typography, search dialog and interactive closure sample.
- Use the Fumadocs headless source loader and MDX compiler for published content.
- Eight-volume, twenty-module registry; stable chapter IDs and URL slugs.
- Two complete introductory chapters, with MDX frontmatter, syntax-highlighted examples, interactive mental models and quizzes.
- Static chapter routes, metadata, generated heading navigation, previous/next links and missing-route handling.
- Search the compiled chapter titles, descriptions and headings, plus existing module and page entries. This is not full-text body search.
- Chapter completion remains separate from module completion and the original closure sample. Existing local progress migrates without losing module or practice state.

## Publishing workflow

1. Choose a stable ID and slug in `src/lib/curriculum.ts`.
2. Add a trusted, reviewed MDX file under the corresponding module directory in `content/handbook`.
3. Keep the registry title, frontmatter title and module metadata in agreement.
4. Update the module `meta.json` order. Use the existing approved MDX components.
5. Validate links, code examples, accessibility, mobile navigation and search before merging.

MDX is trusted repository code, not an input format for arbitrary user submissions. All execution of learner-entered code remains in the isolated browser preview introduced in Milestone 4.

## Validate locally

```sh
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm test
pnpm typecheck
pnpm build
pnpm dev
```

Manual acceptance checks:

1. Open both published chapters from the reader library, roadmap and search.
2. Verify chapter titles, description metadata, section anchors and desktop/mobile TOC.
3. Follow previous/next links and verify the first and last chapter boundaries.
4. Open an unknown chapter path and verify the not-found response.
5. Inspect HTTP and JavaScript highlighting, tables and inline code in both themes.
6. Use every request-journey step, including disabled boundary controls.
7. Submit correct and incorrect quiz answers; reset and use keyboard controls.
8. Mark a chapter complete, reload, check the library/homepage, then undo.
9. Confirm old module, task, interview and closure progress survives the chapter schema extension.
10. Search for title, chapter ID and heading terms; retain Ctrl/Cmd+K and keyboard navigation.
11. Confirm /learn#closures and the coding lab still work.
12. Check layouts at 320, 390, 768, 1024 and 1440 px in both themes, including long code and table scrolling.

Only two chapters are published at this milestone. Remaining curriculum content and cloud synchronization are later work.
