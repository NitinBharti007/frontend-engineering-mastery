# Milestone 06 — Interactive learning components

## Scope

Reuse the Hybrid V2 editor, reader and coding lab. MDX supports CodePlayground, PracticeChallenge, StepVisualizer, KnowledgeCheck, PredictOutput, RequestJourney and copyable code blocks. Two array challenges and guided closure tracing are available in the lab. Chapter 01.02 includes an executable URL example and prediction; chapter 01.01 includes multiple-answer assessment. Correct answers and passed challenges are local activity records. The legacy lab flag is migrated; chapter/module progress remains independent.

## Safety and limits

Learner code runs only in an opaque-origin sandboxed iframe and disposable worker, with network-disabled CSP, bounded source and output, two-second worker timeout and five-second parent timeout. The stop button aborts and removes the frame. Edits/reset/navigation discard stale results. Challenge cases originate from a fixed trusted registry. No secrets, account state or server data are passed into the preview. These controls are not a hardened security boundary or tamper-resistant grader; memory exhaustion and malicious scripts remain browser-local risks. Run only code you understand. Synchronous JavaScript only; no React, DOM or async task support yet. The step visualizer is an authored conceptual trace, not a debugger for arbitrary code. Copy uses the browser clipboard API and offers manual fallback on failure.

## Manual acceptance

1. In both themes open the lab and both published chapters, including mobile widths.
2. Run the original remove-duplicates starter (1/5) and reference solution (5/5).
3. Switch to sum-positive; starter passes 2/5 and reference solution passes 5/5.
4. Mutate input in a challenge solution and confirm relevant cases fail.
5. Edit code after a successful run; stale output disappears. Reset restores starter.
6. Run URL parsing in chapter 01.02, alter the URL, and check output.
7. Run invalid syntax, infinite loop and a network attempt in the local preview; verify errors or bounded termination. Stop a long run, then rerun valid code.
8. Navigate away during execution; verify the new page remains responsive.
9. Use single-answer and multiple-answer quizzes with partial, wrong and correct selections.
10. Use predictions, reset and try again; previously correct status persists.
11. Navigate all request-journey and closure trace steps, reset and verify boundary controls.
12. Copy an editable example and a highlighted code block; verify clipboard text.
13. Reload and check activity totals on dashboard, chapter and lab. Confirm old chapter/module/task/interview progress remains. Test reset with disposable local progress.
14. Use keyboard navigation, visible focus, accessible feedback and reduced motion. Check no horizontal page overflow at 320/390/768/1440px.

Run the standard CI commands and production smoke checks before merge. Browser acceptance remains necessary because HTTP smoke checks cannot exercise worker interaction.
