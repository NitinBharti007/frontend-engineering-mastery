# Milestone 03 — Responsive application shell

The approved Hybrid V2 shell is implemented using the existing design tokens, with no new runtime dependencies. Header height is 68px on desktop and 60px on mobile; sidebar width is 242px, 210px at 1050px and below, and a 260px drawer at 850px and below.

## Scope

- Overview: original hero, animated SVG and statistics.
- Roadmap: all 20 modules, searchable anchors and persistent study-track selection.
- Learn, playground, interviews and dashboard: connected route foundations, not completed features.
- Design system: existing controls integrated into the shared shell.
- Search: 29 indexed destinations, not full-text chapter search.
- Progress: local study-track preference only; lesson completion and accounts follow later.

## Validation

Run:

```sh
pnpm format:check
pnpm lint
pnpm test
pnpm typecheck
pnpm build
pnpm dev
```

The navigation unit tests cover stable module IDs, unique search destinations, route existence, query matching and segment boundaries.

## Manual acceptance tests

1. Compare header, sidebar, hero and statistics to the approved V2 prototype.
2. Navigate all seven routes and check active links and back/forward behavior.
3. Check one header and main landmark on the design system page.
4. Switch light/dark/system theme; refresh and confirm persistence.
5. Open search via button, Ctrl+K or Cmd+K; test focus, typing, empty results, arrows, Enter and Escape.
6. Search event loop, closures, and design system; verify destination and hash scrolling.
7. Change study plan on roadmap; confirm sidebar and overview update, including after refresh.
8. Check widths 320, 390, 768, 850, 851, 1024 and 1440px in both themes for overflow.
9. At mobile width, check drawer close, Escape, backdrop, focus containment and link navigation. Resize to desktop with the drawer open.
10. Test skip link, keyboard navigation, reduced motion and at least one additional browser.

Full pages, MDX, code runners, quizzes, authentication and progress synchronization are separate milestones. The avatar links to the progress page rather than representing a signed-in user.
