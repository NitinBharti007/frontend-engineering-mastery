# Curriculum authoring standard

The goal is frontend engineering mastery, not memorizing framework APIs. Teach the web platform
before abstractions, then revisit earlier concepts at increasing depth. Keep the existing eight
learning volumes and 20 stable module IDs. The platform milestones are a separate history.

## Lesson contract

Every published chapter must be self-contained and use simple English without sacrificing technical
accuracy. Introduce unfamiliar terms before relying on them. Assume only the prerequisites listed
in the chapter. A chapter includes:

1. Objectives and prerequisites, with a concrete problem that motivates the topic.
2. A mental model, a real-life analogy with its limitations, and an accurate technical explanation.
3. A worked example for every substantial concept: inputs, steps, observable output and why.
4. At least one meaningful interactive lab, runnable example or guided browser investigation.
   Use a visual flow for processes, a real browser API for observable behavior, and the isolated
   playground for executable learner code. Label simulations clearly; do not imply real timings.
5. Predict-before-reveal exercises, common mistakes, failure cases and debugging steps.
6. Production implications, trade-offs, accessibility, security and performance where relevant.
7. Knowledge checks with explanations and stable activity IDs; interview questions with reasoning.
8. A hands-on assignment, expected results, completion checklist and further reading.

Prefer small examples that grow into realistic features. Do not hide essential behavior behind
framework magic. Avoid external runtime dependencies in teaching demos unless necessary.
Animations should communicate changes in state or sequence, be user controlled, work without motion,
and respect reduced-motion settings. For process demonstrations, show the actors, direction of
communication, actual example values and what changes at each step. Provide clear explanations,
manual stepping and reset; add play/pause when an automatic sequence helps understanding. Motion
must start at the visible sender and travel toward the visible receiver in the indicated direction.
Keep text readable throughout the animation; distinguish local processing from network messages. A changing
highlight or progress bar alone is not a substitute for a meaningful visual model. Every interactive example needs keyboard access, a visible
focus indicator, understandable labels, a textual explanation and mobile/dark theme support.
No learner code executes on the application server. Never require real credentials or personal data.

## Progressive system design practice

For Module 19, connect independent lessons with a cumulative original workspace laboratory.
Start with a simple happy-path feature, introduce one realistic constraint at a time, show
the failure or limitation, and compare a minimal repair with a production alternative.
Use meaningful inputs, observable outputs and deterministic fixtures. Where appropriate,
let learners trigger a slow response, stale event, permission denial or failed write and
inspect the resulting state rather than only reading about it.

Use RADIO and CCDAO as complementary design lenses, not mandatory architectures. Each design
case should make requirements, component boundaries, data ownership, interface contracts,
state transitions, failures and engineering trade-offs explicit. Use a diagram or guided
experiment where it improves understanding, and include an independently solvable task.
Keep the lab checkpoints, planned topics and actually published lessons clearly distinct.
Credit inspiration without reproducing third-party material; build original demonstrations.

## No unexplained shorthand or skipped steps

- On first use in every chapter, write the accepted full form followed by the abbreviation in
  parentheses. Define the term in plain English, explain why it exists, and give a concrete
  example. Reintroduce important terms even if they appeared in a previous chapter.
- Prefer clear, complete sentences to shorthand in explanations, diagrams, lab instructions and
  assessments. After defining a term, use its standard abbreviation when appropriate for real
  engineering practice. Integrate definitions and full forms into the relevant explanation; do not
  append a duplicate abbreviation glossary or full-form table. Do not invent full forms for names,
  symbols, protocol identifiers or product names that are not acronyms.
- Explain unfamiliar words such as protocol, endpoint, cache, resolver and rendering before
  expecting learners to understand them. Do not replace one unfamiliar term with another.
- Explain code line by line when introducing a new syntax or behavior. State the language,
  environment, input, execution steps, expected output, and why it occurs. Explain units,
  symbols, command options, errors, assumptions and the limits of an analogy or simulation.
- Start with a small working example, change one variable, predict the result, observe it,
  explain it, and then connect it to a realistic production use case. Add a failure example and
  diagnosis where relevant. Never skip a prerequisite or a necessary intermediate step just
  to make a lesson shorter.
- Detailed does not mean unnecessarily complicated: organize advanced material into clearly
  labeled sections, provide prerequisite links, and keep each explanation approachable.

## Teach visually, with guided experiments

- Start each major concept with a familiar task or concrete product scenario. Explain the idea
  in plain language, then introduce its formal name and why it matters. Build from a small
  example to production constraints. Use short sections instead of uninterrupted text walls.
- Every lab must tell the learner what to try, what to predict, how to operate the controls,
  what changes on screen, why it changes and what to take away. Explain the values and units
  next to the result. Include a success and relevant failure or alternative path. Preserve
  previous/next/reset controls for sequences and make the experiment understandable without motion.
- Use an accurate labeled diagram, mini application, timeline or chart whenever it makes a
  relationship, state change, request flow or comparison easier to understand. Prefer local,
  responsive visuals that expose actual example values. Use images only for a concrete
  teaching purpose; provide meaningful alternative text or an adjacent textual explanation,
  creator attribution when needed, and avoid decorative stock images, external image requests
  or motion that distracts from the concept.
- Where a concept has a human consequence, use a short character-led 2D scene or working
  miniature interface: give the person a goal, show their action, show the system response,
  then let the learner change a decision and see the consequence. Use purposeful gestures,
  poses and expressions tied to the actual state; do not add decorative looping motion.
  Keep scenes manually controllable, responsive and readable with reduced motion. Explain
  that the people are illustrative characters and automated services are still software.
  Use short dialogues, concrete values and progressively disclosed technical details; avoid
  replacing a difficult article with a difficult dashboard.
- Give a scene one clear learning mission. Keep the learner's main action obvious, show the
  current step, and reveal extra calculations or implementation details only when useful.
  Prefer a decision at the moment it matters to a collection of unrelated controls.
  Test at narrow mobile widths, use comfortable touch targets, prevent overflow, and keep
  visual and textual state consistent. Animate only state changes, only when the learner
  permits motion, and never block reading or controls on completion of animation.
- Interactive lesson action buttons must adapt to their available content width, not just the
  viewport breakpoint. Use compact, content-sized buttons rather than stretching short labels
  across the row. Simple controls use a minimum 36 CSS pixel height with a mouse, and a minimum
  44 CSS pixel target on narrow or touch-enabled screens. Keep at least 44 CSS pixels of width,
  wrap long labels without truncation, keep icons readable and buttons separated, and preserve
  keyboard focus and disabled/selected states. Test narrow phones, tablets, desktop and wide layouts, including
  touch interactions, dark mode and all major success and failure states. Do not hide overflow
  as a substitute for fitting the controls.
- Reserve the entire movement path around each request, response or illustrated delivery.
  Allow long payloads and endpoint names to wrap without clipping. Verify sender, receiver,
  arrow and message remain separate at the start, middle and end of each animation. Check
  successful, failed and reversed messages at 320, 360, 390 and 768 CSS pixels, as well as
  reduced motion and desktop. Do not hide horizontal overflow to disguise overlapping content.
- Include a concept-specific visual beside the explanation when the relationship is difficult to picture.
  Prefer an original, local, theme-aware diagram with labeled actors, meaningful values, reading order,
  a stated takeaway and a caveat where appropriate. A diagram must be readable without relying on color,
  movement or an external image. Use the reusable `ConceptFlow` for ordered explanations; use a different
  visual model for branching or parallel relationships where a sequence would misrepresent the system.
- After an interaction, distinguish the learner's action, the resulting system state and why that
  result occurred. Update this explanation from the actual simulated state, not a static policy label.
  Preserve meaningful existing feedback and avoid duplicating announcements. Review existing workshops
  individually and cover both normal and relevant failure paths; a diagram is not a substitute for a lab.
- Give learners a concrete prediction, visible result and explanation before introducing the
  next advanced idea. A control panel, numeric dashboard or animated arrow by itself is not
  a complete lesson. Show the user's perspective as well as the implementation.
- Review every planned topic against its explanation, worked example and practice activity.
  Include expected outcomes, assumptions, common misconceptions and realistic trade-offs.
  Mark deeper implementation explicitly for a later named topic when appropriate rather than
  claiming coverage that is not yet published. Do not skip prerequisite concepts.
- During manual acceptance, use the lab as a learner: start from its default state, follow
  the instructions without extra help, change an input, verify the result and explain why.
  Check clarity, keyboard access, readable labels, mobile and dark mode. Do not approve a
  chapter only because automated checks pass.

## Publication and reference rules

- Before any chapter commit is sent for review, run the locked repository formatter and verify
  the exact formatted candidate. For direct GitHub API or connector writes, use the temporary
  formatting preflight branch and READY result described in [AGENTS.md](AGENTS.md). Check
  MDX parsing, fenced examples and Markdown structure as well as formatting. Never skip CI.
- Store lessons as MDX in content/handbook/<module-slug>/<chapter-slug>.mdx.
- Keep frontmatter title and description, module meta.json order, curriculum registry IDs, search,
  chapter navigation and sitemap consistent. Do not renumber or delete existing progress IDs.
- Use official standards, MDN, browser vendor documentation and official framework docs for further
  reading. Link related published MDX chapters in the relevant explanation using canonical
  /learn/... URLs. Do not duplicate the reader's previous and next chapter navigation in Further
  Reading. Mark planned lessons as planned rather than creating dead links. Distinguish normative rules from implementation
  details and simulated results. Review external links before release.
- Cover basics, intermediate application and advanced engineering; include depth appropriate to the
  prerequisite chain rather than cramming the entire subject into one page.
- Mark optional specializations separately from the core path. Teach modern practice and enough
  legacy behavior to debug existing applications. Version-sensitive material must identify its
  version and be reviewed before release.

## Optional video resources

Use the reusable `YouTubeVideo` component beside the concept it supports. A chapter must remain
complete without watching an external video. Prefer a clear, focused English explanation with
usable captions and accurate visuals; include a viewing objective or a question to consider.
Use only original creator uploads, validate the video ID, and record the actual title and creator.
Do not scrape or rehost videos, thumbnails or transcripts. Never require a learner to subscribe,
sign in to YouTube, or watch a video to receive chapter completion.

Review the full video, captions, any version-specific claims and actual embedding on a preview
before approving publication. Record review evidence in the chapter pull request; an available
watch page alone is not evidence of embeddability or technical accuracy. If a video uses a
simplified or older model, add a specific caveat or choose a better video. Recheck broken links
and replace or remove unavailable resources.

Use the fixed privacy-enhanced embed host, no autoplay and no third-party player or thumbnail
requests before a learner chooses to load the video. Keep the creator credit, disclosure,
unload control and direct YouTube link visible. Do not weaken the isolated code runner or the
application's framing protections to enable playback. Follow the
[YouTube embedding documentation](https://support.google.com/youtube/answer/171780).

## Acceptance checklist

A reviewer should be able to trace each planned topic to a published chapter or an explicit backlog
item. Check every abbreviation, prerequisite, example, exercise answer, code output, link and diagram. Verify actual browser
behavior rather than guessing. Run existing CI, add regression coverage for new interactions, inspect
mobile, dark mode, keyboard, and reduced-motion states, and confirm existing learning progress.
Do not claim mastery, exhaustive coverage or completion solely because a chapter exists.
