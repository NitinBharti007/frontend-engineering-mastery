# System design interactive learning review

This is a tracked enhancement pass for issue #47, not a claim of complete manual acceptance.
The stable engineering-lab registry contains 102 entries: eight Web Fundamentals activities and
94 System Design activities, including static visual explanations. Preserve all activity IDs,
chapter URLs, learner progress and existing tests.

## Batch A: Chapters 19.01–19.05

Source review of all 16 registered activities in these chapters. Ten have targeted changes;
six already have useful guided feedback or an accurate static diagram and are retained for
manual acceptance. No new activities or dependencies.

| Chapter | Activity                | Source review decision                                                                       |
| ------- | ----------------------- | -------------------------------------------------------------------------------------------- |
| 19.01   | Requirements story      | Retain the question, answer, example and design decision.                                    |
| 19.01   | Architecture map        | Retain the labeled request/response diagram; this is static.                                 |
| 19.01   | Search request flow     | Retain stepped messages and normal/unavailable paths.                                        |
| 19.01   | Search interface states | Retain the late-response decision and request timeline.                                      |
| 19.01   | Catalogue strategy      | Explain first load, repeat search, retained records and visible results from current state.  |
| 19.02   | Capacity estimation     | Quantify origin work avoided; explain zero and complete cache-hit cases.                     |
| 19.02   | Latency percentiles     | Explain target misses and an illustrative 95% objective using actual sample counts.          |
| 19.03   | Architecture impact     | Explain why each reached consumer imports a reviewed module and identify unaffected modules. |
| 19.03   | Boundary workshop       | Retain existing responsibility decisions and examples.                                       |
| 19.03   | Provider switching      | Explain the actual mapping, invalid response, empty response and initial state.              |
| 19.03   | SOLID workshop          | Retain existing choice-specific consequences and reasoning.                                  |
| 19.04   | Cart ownership          | Show both quantities and the derived total with the current ownership explanation.           |
| 19.04   | State ownership         | Explain the learner's selected category and the best starting category.                      |
| 19.04   | Checkout state machine  | Explain accepted and ignored transitions, retry and reset.                                   |
| 19.05   | Data normalization      | Explain divergent copies versus shared references and calculate the cart display estimate.   |
| 19.05   | Contract validation     | Add optional predictions, feedback and a card preview driven by the validated result.        |

Existing browser tests are extended to cover the new feedback, including the already-tested
narrow widths. Formatting preflight, normal CI, dark mode and manual learner acceptance
are pending for the candidate. No new video is approved in this batch.

## Batch B: Chapters 19.06–19.09

Source reviewed all 22 registered activities. Seventeen receive targeted changes; five retain their existing guided outcomes. No new dependencies or activity IDs.

| Chapter | Activity              | Source review decision                                                 |
| ------- | --------------------- | ---------------------------------------------------------------------- |
| 19.06   | API exchange          | Retain the stepped request and missing-task explanation.               |
| 19.06   | API workspace         | Explain the next action for each HTTP response.                        |
| 19.06   | API payload           | Compare body bytes and request counts with the screen-shaped baseline. |
| 19.06   | API integration       | Explain partial service recovery versus a complete board.              |
| 19.06   | API contract          | Describe why each sample is accepted or rejected.                      |
| 19.07   | Request scheduling    | Quantify time saved and concurrency budget.                            |
| 19.07   | Search race           | Retain request identity, cancellation and stale-result feedback.       |
| 19.07   | Input rate            | Quantify requests avoided and compare final input and send times.      |
| 19.07   | Retry policy          | Show attempts used, next start time and terminal decision.             |
| 19.07   | Partial board         | Retain per-section request counts and recovery explanation.            |
| 19.08   | HTTP cache            | Retain Phase 1 feedback and cache counters.                            |
| 19.08   | Stale refresh         | Explain current data age against both thresholds.                      |
| 19.08   | Cache key             | Compare requested task with the mismatched cached record.              |
| 19.08   | Cache invalidation    | Retain stale query counts, per-view results and refetch scope.         |
| 19.08   | Cache eviction        | Explain the current hit, miss and eviction reason.                     |
| 19.09   | Mutation feedback     | Compare final outcomes of all save policies.                           |
| 19.09   | Concurrent rollback   | Compare final outcomes of both rollback strategies.                    |
| 19.09   | Acknowledgement order | Compare final outcomes of both response strategies.                    |
| 19.09   | Temporary task        | Compare final outcomes of both identity strategies.                    |
| 19.09   | Version conflict      | Compare final outcomes of both conflict strategies.                    |
| 19.09   | Duplicate submission  | Compare final outcomes of both submission strategies.                  |
| 19.09   | Read-your-writes      | Compare final outcomes of both read strategies.                        |

The shared mutation comparison appears only after the selected trace finishes. Existing browser
tests are extended; exact candidate formatting preflight and CI are required before merge.
Manual visual acceptance remains pending.

## Batch C: Chapters 19.10–19.13

Source reviewed all 30 registered activities; 23 receive targeted changes and seven retain useful existing feedback.

| Chapter | Activity                | Source review decision                                           |
| ------- | ----------------------- | ---------------------------------------------------------------- |
| 19.10   | Rendering strategies    | Compare alternative browser states at the current tick.          |
| 19.10   | Static regeneration     | Compare snapshot outcomes at the current step.                   |
| 19.10   | Hydration               | Explain markup visibility and activation separately.             |
| 19.10   | Component boundaries    | Compare client allocations and activation at the current step.   |
| 19.10   | Streaming dashboard     | Compare partial and blocking delivery states.                    |
| 19.10   | Navigation history      | Explain push, replace and scroll restoration after user actions. |
| 19.10   | Route loading           | Compare route states including failed chunks.                    |
| 19.11   | Browser pipeline        | Retain the stepped diagram and explanations.                     |
| 19.11   | Rendering changes       | Quantify layout displacement versus translation.                 |
| 19.11   | Layout reads and writes | Compare read-after-write groups.                                 |
| 19.11   | Main thread             | Compare click delay and refresh intervals.                       |
| 19.11   | Memory lifecycle        | Explain closed sessions and referenced objects.                  |
| 19.11   | Web Vitals              | Identify the metrics outside the good range.                     |
| 19.11   | Performance budgets     | Quantify remaining budget or overage.                            |
| 19.12   | Edge delivery           | Retain origin count and cache-policy explanations.               |
| 19.12   | HTTP transport          | Retain stream recovery comparisons.                              |
| 19.12   | Compression             | Compare modeled bytes and transfer time.                         |
| 19.12   | Bundle graph            | Compare initial and deferred assets and styles.                  |
| 19.12   | Resource priority       | Compare hero completion and optional transfer.                   |
| 19.12   | Images and fonts        | Compare selected image width and total payload.                  |
| 19.12   | Asset releases          | Retain failure and guarded recovery trace.                       |
| 19.12   | Delivery scale          | Compare origin request count and browser traffic.                |
| 19.13   | Dataset filtering       | Compare transferred record counts.                               |
| 19.13   | Cursor pagination       | Retain duplicate and missing task outcomes.                      |
| 19.13   | Progressive feed        | Retain generation and stale-response feedback.                   |
| 19.13   | Fixed virtual list      | Quantify logical rows outside the mounted window.                |
| 19.13   | Variable-height rows    | Explain the measured anchor outcome.                             |
| 19.13   | Dataset worker          | Retain real worker result and independent counter.               |
| 19.13   | Chart aggregation       | Compare displayed groups with original samples.                  |
| 19.13   | Dataset retention       | Quantify estimated retained payload avoided.                     |

Existing browser assertions are extended. No new dependencies, activity IDs or chapter URLs.
Exact formatting preflight and CI are required; manual learner acceptance remains pending.

## Batch D: Chapters 19.14–19.16

Source reviewed 26 activities; 24 receive targeted changes and two retain existing feedback.

| Chapter | Activity                   | Source review decision                                        |
| ------- | -------------------------- | ------------------------------------------------------------- |
| 19.14   | Component contracts        | Explain whether the current action accepts activation.        |
| 19.14   | Input ownership            | Compare React state and the last explicit browser read.       |
| 19.14   | Headless disclosure        | Count open independent panels.                                |
| 19.14   | Design tokens              | Connect resolved colors and spacing to the selected policies. |
| 19.14   | Container layout           | Explain the requested width against the layout threshold.     |
| 19.14   | Reusable forms             | Explain the pending draft lock.                               |
| 19.14   | Accessible reordering      | Show the resulting task order.                                |
| 19.14   | Design system releases     | Explain when the comparison is ready for a release decision.  |
| 19.15   | Semantic names             | Retain role, name, description and activation feedback.       |
| 19.15   | Keyboard tabs              | Explain when focused and selected tabs differ.                |
| 19.15   | Modal focus                | Explain initial and restored focus.                           |
| 19.15   | Action menus               | Identify the current active command.                          |
| 19.15   | Accessible combobox        | Explain input focus and active option relationship.           |
| 19.15   | Live announcements         | Explain the stable status region.                             |
| 19.15   | Contrast inspection        | Explain the result for the selected text criterion.           |
| 19.15   | Reflow and motion          | Explain the current sample settings.                          |
| 19.15   | Accessible error summaries | Count fields with errors.                                     |
| 19.16   | Locale negotiation         | Explain the winning preference source.                        |
| 19.16   | Message catalogs           | Explain fallback without changing the key.                    |
| 19.16   | Plural rules               | Distinguish quantity and ordinal categories.                  |
| 19.16   | Number formatting          | Distinguish representation from conversion.                   |
| 19.16   | Time zones                 | Compare the selected clock with UTC.                          |
| 19.16   | Direction and layout       | Identify the logical start edge.                              |
| 19.16   | Locale-aware search        | Retain matching count, results and empty feedback.            |
| 19.16   | Language switching         | Compare active and saved language and pending requests.       |
| 19.16   | Localized delivery         | Explain whether the exact key is cached.                      |

All 94 System Design activities have now received a source review (74 enhanced, 20 retained).
Existing browser assertions are extended. Exact formatting preflight and CI remain required.
Manual visual and learner acceptance are not yet complete.

## Remaining review

- Revisit the eight Web Fundamentals activities separately if needed; Module 01 expansion
  remains paused until Module 19 is complete.
- Review optional video resources according to CURRICULUM-STANDARD.md.
- Complete manual learner acceptance, responsive, keyboard, reduced-motion and dark-mode checks.
