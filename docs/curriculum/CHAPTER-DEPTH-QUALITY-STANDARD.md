# Chapter depth and teaching quality standard

## Why this exists

A chapter must teach a beginner to reason about a real interface, not merely list vocabulary. The 19.18–19.25 quality audit found a sharp decline in narrative depth compared with 19.01–19.17. This document is a review rubric for future chapters and revisions, not a substitute for hands-on content.

## Every new chapter must include

1. **A relatable user story** that names the visible problem and why a developer must solve it.
2. **A glossary in simple language** that introduces terminology before using it in complex diagrams.
3. **A complete request/interaction journey** showing what the user does, what React does, what the network does and what the server confirms.
4. **At least one annotated architecture diagram** with arrows explained in surrounding prose.
5. **Worked code or API contracts** with explicit explanation of inputs, outputs and failure behavior.
6. **Real-world trade-offs**: when the technique helps, when it hurts and a simpler alternative.
7. **An interactive example** where it meaningfully improves understanding; describe what to click and what changes internally.
8. **Mobile and accessibility checks**, including keyboard and narrow-screen behavior.
9. **Loading, empty, error, offline and retry behavior**, tailored to the feature.
10. **Practice tasks with expected reasoning**, not only multiple-choice recall.
11. **An interview-ready answer** grounded in the worked example.
12. **Credible further reading**; diagrams and video links only when they teach a concrete concept.

## Audit of published Module 19

- 19.01–19.17: generally substantially longer and narrative-rich; retain existing labs and review for clarity individually.
- 19.18: noticeably shorter than earlier chapters; deep-dive real-time delivery, deduplication and reconnection added.
- 19.19: short; offline mutation queue, conflicts and sync state workshop added.
- 19.20: short; resumable upload, streaming and media-state workshop added.
- 19.21: short; testing layers, false-positive and CI workshop added.
- 19.22: short; metrics, traces, logs and debugging workshop added.
- 19.23: short; rollout, assignment, guardrails and rollback workshop added.
- 19.24: short; expand–migrate–contract and release gate workshop added.
- 19.25: short; full autocomplete interaction, debounce and stale-response workshop added.

## Release checklist

Review a chapter as a learner who has never seen the topic. Every diagram should have an explanation; every lab should say what to do, what to observe and why it happens. Do not inflate length with repeated definitions. Prefer a complete walkthrough and exercises over long bullet lists. Run formatting, MDX build, tests, browser checks and accessibility checks before merging.

## Follow-up

The new deep-dive sections are a first substantive remediation. Future reviews should continue to strengthen examples and interactivity rather than treating a word count as a guarantee of quality.

## Chapter 19.18–19.26 audit (December 2026)

The first 15 chapters establish the preferred teaching benchmark: connected explanation, grounded scenario, clear diagrams, practical code and learner exercises. Chapters 19.18–19.26 were audited after learners reported too many short heading-only explanations. The first remediation added compact workshops, but did not close the depth gap.

This follow-up adds a second, longer, scenario-driven worked journey to **each of the nine published chapters** 19.18–19.26. Each journey connects requirements, state and data ownership, failures, trade-offs, recovery, practice and an interview answer. These additions are **incremental remediation, not certification of parity** with the longest earlier chapters. Do not describe these chapters as fully rewritten until a learner review and a chapter-by-chapter quality audit confirms that the main numbered sections are equally explanatory.

### Further acceptance work before declaring parity

- Read every numbered section aloud as a beginner: replace definition-only paragraphs with a concrete cause-and-effect explanation and a worked example.
- Verify each chapter includes complete requirements, architecture boundaries, API or data contracts, state ownership, security/privacy, accessibility, mobile constraints, failure recovery, performance budgets and a realistic test plan **where relevant**; explain why an item is out of scope rather than padding the lesson.
- Verify every interactive lab has a plain-language setup, prediction prompt, visible consequence, explanation of the result and a failure scenario; test at 320px, with keyboard, reduced motion and screen reader semantics.
- Prefer annotated sequence diagrams, state diagrams or small component diagrams over decorative images. Use external videos only when curated and maintained.
- Review the curriculum registry for chapter-title consistency: the published 19.23 lesson covers feature flags and experimentation while the current syllabus labels 19.23 architecture at organization scale. Resolve the mismatch without silently renumbering URLs or losing the organization-scale coverage target.
- Check 19.26 Social Feed especially carefully: its initial content is substantially shorter than earlier chapters despite several labs.
- Run formatting, content/build, unit, browser/accessibility, learning database and performance/security workflows before merge.

## Mandatory pre-PR validation for handbook edits

Before opening a pull request that changes an MDX lesson, run the repository's formatter and verify the result:

```bash
pnpm exec prettier --write content/handbook/system-design-architecture
pnpm format:check
pnpm lint
pnpm typecheck
```

Run the relevant tests and build for changed components. **Do not open the PR until formatting passes locally.** Prettier 3 may normalize Markdown emphasis from asterisks to underscores, even if both render identically. The GitHub Contents API does not automatically run the repository's formatter. If editing directly through an API, either run the formatter in a checked-out workspace or treat the PR as unverified and compare the exact CI formatter diff before claiming readiness.

The CI browser job depends on validation. When formatting fails, a skipped browser shard is a downstream consequence, not a separate browser regression. Lighthouse can also fail independently due to its runner; inspect its process output and rerun before attributing a failure to page performance. Never weaken performance budgets to make a flaky run green.
