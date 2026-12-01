# Milestone 14 — documentation-first UI/UX

## Reference and scope

The user selected [Telusko Docs](https://docs.telusko.com/docs) as the visual target. The
[reference repository](https://github.com/telusko-aliens/Telusko-Docs) uses a Fumadocs DocsLayout,
DocsPage with the `clerk` table of contents on desktop and in the mobile popover, neutral theme
preset, warm light backgrounds, blue accents, dark neutral surfaces and Inter typography.

The [upstream Clerk implementation](https://github.com/fuma-nama/fumadocs/blob/dev/packages/radix-ui/src/components/toc/clerk.tsx)
shows the stepped depth rail; the
[upstream page slot](https://github.com/fuma-nama/fumadocs/blob/dev/packages/radix-ui/src/layouts/docs/page/slots/toc.tsx)
shows the mobile reading-location trigger. The first batch implements equivalent behavior in
our existing reader without importing or copying Telusko's code, assets, branding or content.

## Phase 14.1 — reader foundation

- Semantic light/dark tokens follow the reference direction. Accent and muted foreground values
  are intentionally adjusted for contrast; status colors remain meaningful. Do not promise
  pixel-identical rendering before manual comparison.
- The chapter reader uses the existing sans-serif stack (Inter when installed, system fallback),
  a compact heading scale and restrained separators. A verified bundled font is a later task.
- The contents panel uses a stepped rail with heading-depth offsets, an active heading marker,
  local automatic scrolling and a sticky desktop list. The mobile version uses a native
  disclosure with a current-heading label and section-position indicator, closes on selection
  or Escape, and does not expand the page layout while open. The indicator represents heading
  position, not measured reading completion.
- One scroll-aware provider tracks headings; it recomputes after scroll, resize, hash changes
  and reader reflow. Use real fragment anchors and preserve existing IDs and native history.
- The existing chapter content, labs, sidebar, search, progress and authentication remain.
  This batch adds no dependencies and leaves the lockfile unchanged.

## Phase 14.2 — documentation navigation

- The existing shell now uses a compact brand/header, quieter icon buttons and search dialog,
  and direct repository access. The native search and navigation dialogs retain their keyboard
  and focus behavior.
- The handbook sidebar derives its published hierarchy from the curriculum registry, expands
  the current module on direct navigation and marks the exact chapter as current. Completion
  indicators read the existing progress store. Unpublished chapters do not gain dead routes.
- The learning track, account and synchronization status remain accessible, without a nested
  outlined track card. Light, dark and system appearance controls are available in navigation.
- All redesign work stays on the same feature branch until the full milestone is accepted.
  The Fumadocs UI dependency compatibility proof remains pending; no dependencies were added.

## Phase 14.3 — shared documentation components

- Code snippets use a theme-aware card surface, compact header, native scroll viewport and
  copy action. Existing compiled Shiki token colors are used in the matching theme; the
  executable consoles keep their distinct terminal surface.
- The MDX registry exposes reusable Callout, Accordions/Accordion, Tabs, Steps/Step,
  Cards/Card and FileTree/Folder/File components. Tabs accept a label and items with label
  and content; arrow keys, Home and End select tabs without remounting their panels.
- Existing Note, table, code, quiz and chapter navigation presentations are refined without
  modifying the chapter source, activity IDs or exercise logic.
- The design-system page previews the actual components and updated palette. Native
  disclosure and select semantics, visible keyboard focus and reduced motion remain.

## Phase 14.4 — navigation cleanup and interactive learning surfaces

- Keep account access, repository access and one light/dark/system appearance control in the
  global header. The header account link remains available on narrow screens. Remove the
  duplicate sidebar actions, header navigation links, roadmap shortcut and study-track card.
  The existing roadmap, dashboard and search retain their functions and destinations.
- The sidebar contains one workspace link per destination, the published chapter hierarchy,
  and compact synchronization status. No duplicate appearance control on the design-system page.
- Refine shared learning surfaces, story panels, network actors, explanatory results, architecture
  cards and interactive controls without changing the existing lesson scenarios, animation paths,
  persistence or activity IDs.

## Phase 14.5 — overview and learning library

- Replace the dashboard-like overview with a restrained handbook introduction, actual publication
  counts, the next incomplete chapter, published topic links and the existing daily study checklist.
- Group the learning library by published module, with local search by title, ID and module,
  real completion indicators and a clear distinction between published and planned content.
- Preserve the interactive closure sample, its anchors, saved activity state and the study checklist.
- Address previous CI failures: improve light syntax-color contrast, match the mobile contents
  accessible name to its visible label, align mobile fragment navigation and update outdated
  test selectors without disabling accessibility assertions.

### Overview refinement — editorial landing

- Replace the decorative hero diagram and boxed statistics with a text-first introduction, one
  primary action, an inline roadmap link and a quiet curriculum summary.
- Use borderless next-lesson and topic entries instead of outlined cards and progress widgets.
  Keep real completion counts and use the dashboard for detailed progress.
- Keep the daily checklist in an optional native disclosure, with persistent completion and
  track data. Preserve keyboard focus and use only brief, reduced-motion-aware affordances.

### Compact overview revision

- Follow the reference welcome page's compact documentation hierarchy instead of a promotional
  hero or dashboard. Use a short introduction, compact actions and an inline publication count.
- Keep one quiet, unoutlined next-lesson surface. The topic directory and practice shortcuts
  use a responsive two-column arrangement without individual card borders or shadows.
- Use a 22-pixel desktop section gap and an 18-pixel narrow-screen gap. The daily checklist
  remains collapsed by default; opening it preserves all existing task and track state.
- Validate actual spacing, topic alignment, absence of dashboard widgets and horizontal overflow
  at five viewport widths. Attach light and dark overview screenshots at 320 and 1440 pixels.

## Phase 14.6 — roadmap and learning progress

- Use a compact study-track selector, phase jump links and a continuous curriculum outline
  instead of seven bordered phase cards. Keep all 20 module anchors, chapter links,
  self-reported module completion and relative study schedules.
- Show publication status and chapter completion separately, including the existing 38-chapter
  system design plan. Planned modules do not become published lessons.
- Replace the large progress ring and nested dashboard cards with a linear curriculum summary,
  phase progress, practice results and completed-module history. Keep reset confirmation,
  pending-write protection, guest/account scope, manual synchronization and next-lesson links.
- Add narrow and wide viewport tests for track persistence, chapter links, module completion,
  separate chapter counts, reset cancellation/confirmation and compact layout screenshots.

## Phase 14.7 — coding and interview practice

- Use compact page headings, a quiet challenge selector and a problem/editor split on
  desktop. Stack the problem and editor on narrow screens. Replace the boxed prompt with
  example rows and native disclosures for hints and reference solutions.
- The practice editor uses the shared light/dark documentation palette, a compact toolbar,
  a primary run action and distinct output and test-result states. Keep the underlying
  browser-worker execution, stop/reset behavior, trusted case data and activity IDs.
- Present interview questions as a single readable list with topic filters, optional
  reference answers and explicit review actions. Keep the original question bank and saved
  review records. Use compact separators rather than nested cards.
- Regression tests cover challenge switching, execution and result persistence, solution
  loading, interview filtering, disclosure, review persistence and responsive dark mode.

## Phase 14.8 — authentication and account settings

- Replace the oversized split hero and bordered authentication cards with a compact single-column
  form, consistent heading, labeled fields and quiet contextual actions. Keep one global
  account entry and appearance menu in the application header.
- Show sign-in, registration, confirmation resend and password recovery as focused forms.
  Preserve server actions, field names, validation, password requirements, browser-specific
  email-link instructions and recovery authorization. Move focus to the heading when the
  learner intentionally changes forms.
- Use shared message layouts for unavailable email links, password updates and failed sign-out.
  Account settings use unboxed identity, synchronization, explicit guest import and session
  sections. Preserve verified-account gating and the unsaved-change sign-out warning.
- Test both screen sizes and themes, authentication form transitions, invalid credentials,
  unauthenticated recovery denial, account settings and existing sync isolation. Browser
  fixtures cannot prove live provider email delivery; retain the installed SDK PKCE and
  runtime security checks and require live email-flow acceptance before release.

## Phase 14.9 — release cleanup

- Keep Fumadocs Core and MDX with the scoped documentation adapter already implemented. Do not
  introduce an unverified UI dependency or rewrite the learning routes at release time.
- Remove prototype galleries and obsolete layout components from learner navigation. Keep the
  design-system route as a compact maintainer reference for compatibility.
- Move the original closure lesson into the coding playground, keep the old library fragment
  pointing to a link to that exercise, and preserve all activity and completion identifiers.
- Address mobile contents selection, review button accessibility and mobile test navigation.
- Release remains gated on CI, preview inspection and live authentication acceptance.

### Touch dropdown consistency

Enable the existing customizable native select on touch devices as well as desktop. Older
touch browsers without customizable select support use an accessible themed dialog with explicit
selection, a close action, Escape dismissal and focus restoration. Retain native controls in
forced-colors mode and on older desktop browsers. Exercise real touch input in browser tests,
including a simulated missing-feature path and a dark-mode picker screenshot.

### Coding lab organization

- Provide three clearly named destinations within the coding lab: tested coding challenges,
  a free JavaScript scratchpad and a directory of published engineering labs.
- Group the two existing challenges by topic and difficulty without prototype numbering.
  Link the engineering directory to stable, explicitly named anchors wrapping the real
  MDX experiments. Do not depend on generated heading text, which may be a React node.
  A source test checks all registry entries; a browser test verifies every rendered target.
  Do not present planned topics as available.
- Move the closure theory, trace, prediction, editor and quiz to a dedicated practice page
  until the Advanced JavaScript chapter is published. Preserve legacy fragments, search
  discovery, all existing completion identifiers and the isolated JavaScript runner.
- Test navigation, execution, error recovery, deep links and the responsive layout in both themes.

### Chapter-first learning cleanup

- Retire the standalone coding lab, its duplicate experiment directory and its navigation/search
  entries. Old playground bookmarks redirect to the handbook. Published experiments remain in
  their original chapters, including all 29 stable anchors.
- Preserve the reusable JavaScript editor, challenge component, trusted cases, activity IDs
  and saved progress. Keep the existing closure exercise linked only from its Advanced JavaScript
  module and progress history until the relevant chapter is published. The two array challenges
  remain in source for future JavaScript chapters, rather than being presented as a separate product.
- Keep past challenge results visible only when learners have completed them. Do not publish
  placeholder content or count future exercises as published chapters.
- Measure the published URL and DNS chapter with its actual JavaScript editor in place of the
  retired playground in performance and deployment smoke checks. Keep the same budgets.
- Validate navigation, legacy routing, real browser execution, saved progress, and all published
  experiment anchors without restoring the retired directory.

### Narrow-screen table and answer layout

- Keep comparison tables semantic and keyboard-scrollable. Mobile tables reserve readable
  column widths, wrap at normal word boundaries, and scroll within their existing region.
- Preserve inline code and technical identifiers without squeezing them into narrow columns.
  Keep quiz controls fixed-size with normally wrapping answer text and 44px row targets.
- Verify real published tables and answer rows across narrow phones, tablet and desktop,
  including horizontal scrolling, page overflow, selection and both color themes.

## Acceptance

Keep issue #56 open until all batches pass. Preserve #39 and #47. Verify all nine published
chapters and stable activity IDs. Test 320, 360, 390, 768, 1024, 1280, 1440, 1920 and 2560 CSS
pixel widths in light/dark/system themes, including long contents lists, nested headings,
fragment links, keyboard focus, real scroll tracking, touch controls and reduced motion.
Run formatting, lint, types, unit tests, browser tests, accessibility scans, production
build/smoke, security audit and the existing Lighthouse budgets without weakening checks.

The branch is a candidate until CI and a real browser walkthrough pass. Source inspection
does not establish pixel parity or cross-browser acceptance. Use the actual preview for the
owner's visual decision. After production verification, resume Chapter 19.07.
