# Milestone 04 — Core learning platform

Six core screens implement the approved Hybrid V2 prototype within the existing application shell. The design-system route remains available. This milestone includes sample content rather than the full curriculum, and keeps the same dependencies.

## Features and boundaries

- Overview: sample lesson, six daily tasks and seven phase links.
- Roadmap: 20 stable module anchors, two study tracks, self-reported completion.
- Lesson: interactive closure diagram, editable counter experiment, three-option quiz and completion toggle.
- Coding lab: remove-duplicates exercise, hints, reference solution and five live test cases.
- Interviews: six sample questions, topic filtering, answer disclosure and review tracking.
- Dashboard and sidebar: derived local progress, phase breakdown, completed modules and confirmed reset.
- Daily tasks reset using the browser's local calendar date; other progress is preserved.
- Progress is browser-only and self-reported. There are no accounts, full MDX chapters, backend grading, or certificates.
- The local JavaScript preview runs synchronous code in a fresh worker inside an opaque-origin sandboxed iframe with a restrictive CSP, input/output limits and a two-second worker timeout. It is not a hardened adversarial sandbox; resource exhaustion and result tampering remain possible. Do not pass secrets or treat results as authoritative. No learner code runs on the server.

## Local validation

```sh
pnpm format:check
pnpm lint
pnpm test
pnpm typecheck
pnpm build
pnpm dev
```

Manual acceptance checks:

1. Compare all six screens in light and dark themes to the approved V2 prototype.
2. Open every page, search destination, phase link and module anchor.
3. Toggle a daily task; verify its count, dashboard and reload persistence.
4. Change learning tracks; verify times, phase dates, header statistics and sidebar.
5. Toggle a module; verify sidebar percentage, dashboard ring, phase counts and reload.
6. Verify cross-tab local progress updates and reset confirmation/cancellation.
7. Click Call next() twice; verify count 2, then reset to 0.
8. Run the default counter; confirm output 1 and 2. Edit its start value and run again.
9. Run invalid code and an infinite loop; confirm errors/timeouts and responsive controls.
10. Attempt a network request from the preview; confirm CSP blocks it. Never test with secrets.
11. Check incorrect/correct quiz feedback and sample lesson completion.
12. Run the starter challenge; expect 1/5 passed. Load the reference solution; expect 5/5 passed. Check dashboard.
13. Filter interviews, reveal answers and mark/unmark reviewed questions.
14. Verify reset clears only learning progress, preserving track and theme.
15. Test responsive widths 320, 390, 768, 850, 851, 1024 and 1440px; inspect overflow, focus, keyboard navigation and reduced motion.
16. Verify the design system remains usable.

The next milestone integrates the content engine. Browser E2E and hardened execution infrastructure are follow-up work.
