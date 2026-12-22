# Module 19 — Frontend system design and architecture

Milestone 13 (issue #47) is the current priority. Module 01 is paused after Chapter 01.03.
The handbook remains in its original curriculum order. Each entry below is a coverage target,
not a claim of publication or mastery. The registry is the source of truth for published lessons.

Revised coverage: 38 chapters. Preserve existing chapter IDs, URLs and learning activities.
Chapters 19.01–19.26 are published; 19.27–19.38 are planned until separately implemented
and accepted. The existing 30-chapter plan is expanded, not replaced.

## Part 1 — Design foundations

**19.01 Introduction to Frontend System Design.** Design purpose; frontend and backend boundaries;
requirements; high-level and low-level design; RADIO and CCDAO; client/server responsibilities; authority,
interfaces and trade-offs. Worked product catalogue; network-flow and catalogue-strategy labs.

**19.02 Requirements, Constraints and Capacity Estimation.** User journeys, scope, functional and
non-functional requirements, service-level indicators and objectives, latency/throughput,
concurrency, memory, bandwidth, traffic, budgets, acceptance criteria, cost and risk;
minimum end-to-end user journey (steel thread), shared domain vocabulary and explicit exclusions. Work through
units, estimates, percentiles and representative devices; separate assumptions from measurements.

**19.03 Application Architecture, Boundaries and Patterns.** Layers, feature slices, modules,
dependency direction, separation of concerns, cohesion/coupling, composition, interfaces, SOLID
principles with frontend examples, Model–View–Controller and Model–View–ViewModel, modular
monoliths, dependency inversion, anti-patterns, incremental refactoring.

**19.04 State Ownership and Client Data Flow.** Local, shared, URL, persisted, derived and remote
state; forms, state machines, unidirectional flow, context, reducers, query caches and external
stores; synchronization and avoiding duplicate sources of truth. Explain React-specific options
only after the general model.

## Part 2 — Data and communication

**19.05 Data Modeling, Normalization and Contracts.** Entities, relationships, identifiers, maps,
lists, normalized and nested representations, immutable updates, runtime validation, typed
contracts, derived selectors, nullability, ownership, versioning and pagination models;
Domain-Driven Design (DDD) fundamentals, entity relationship diagrams, domain versus view
models, explicit denormalization and reconstruction of related data.

**19.06 API Design and Client–Server Integration.** HTTP semantics, REST, GraphQL, remote procedure
calls, backend-for-frontend, contract evolution, schemas, validation, error formats, serialization,
authentication boundaries and server/client responsibilities. Compare alternatives rather than
assuming one protocol fits every feature.

**19.07 Fetching, Concurrency and Resilience.** Request waterfalls, parallel fetching, cancellation,
race conditions, debouncing, throttling, deduplication, retry and exponential backoff with jitter,
timeouts, rate limits, partial failure, circuit-breaker concepts and safe retries.

**19.08 Caching and Invalidation.** Browser, application, service-worker and shared edge caches;
cache keys, lifetimes, freshness, validators, stale-while-revalidate, invalidation, eviction,
privacy and tenant-aware cache partitioning. Show stale and fresh views.

**19.09 Mutations and Consistency.** Optimistic and pessimistic updates, rollback, authoritative
server responses, idempotency, duplicate submissions, conflict detection, version checks,
read-your-writes, eventual consistency and reconciliation.

## Part 3 — Rendering and performance

**19.10 Rendering, Routing and Navigation.** Client-side rendering, server-side rendering,
static generation, incremental regeneration, server components, streaming, hydration, islands,
route splitting, deep links, navigation state, loading/error boundaries and search indexing.
Keep framework-version-specific details separate from browser principles.

**19.11 Browser Rendering and Performance.** Critical rendering path, layout, paint, compositing,
main-thread tasks, memory, Core Web Vitals, measuring with Developer Tools and real-user
monitoring, performance budgets, profiling, responsiveness and diagnosing regressions.

**19.12 Resource Delivery and Scaling.** Content delivery networks, edge/origin, HTTP transport
trade-offs, compression, bundling, tree shaking, splitting, priority hints, prefetch/preload,
images, fonts, asset versioning, cache busting, third-party scripts and deployment costs.

**19.13 Large Datasets and Virtualization.** Server and client filtering, stable sorting,
offset/cursor pagination, infinite scrolling, virtual windows, overscan, variable heights,
accessible lists, workers, charts, memory limits and progressive loading.

## Part 4 — Production interfaces

**19.14 UI Architecture and Design Systems.** Responsive layout, composition, component
interfaces, controlled and uncontrolled inputs, design tokens, variants, theming, forms,
validation, reusable patterns, visual regression and design-to-code collaboration.

**19.15 Accessibility and Inclusive Experiences.** Semantic HTML, keyboard and focus management,
assistive technology, accessible names, landmarks, announcements, contrast, reduced motion,
dialogs, complex widgets, Web Content Accessibility Guidelines and manual testing.

**19.16 Internationalization and Localization.** Locale negotiation, message catalogs, plural
rules, dates/numbers/currencies, right-to-left layouts, text expansion, language switching,
time zones, formatting APIs, locale routing and multilingual search.

**19.17 Authentication, Authorization, Security and Privacy.** Sessions, cookies, tokens,
identity flows, cross-site scripting, cross-site request forgery, cross-origin policy, content
security policy, safe rendering, dependency risks, secrets, multi-tenant isolation, consent,
data minimization and server-enforced access. Use only local defensive examples.

## Part 5 — Advanced architecture and operations

**19.18 Real-Time Systems.** Polling, long polling, server-sent events, WebSockets, presence,
heartbeats, reconnect with backoff, ordering, deduplication, resume cursors, delivery semantics,
backpressure and authentication renewal.

**19.19 Offline-First and Progressive Web Applications.** Service workers, lifecycle and update
strategy, offline shell, IndexedDB, storage quotas, cache policies, offline queues, synchronization,
conflicts, offline security and degraded-network experience.

**19.20 Files, Media and Streaming.** Upload progress, validation, direct-to-storage upload
contracts, resumable transfers, chunking, retry, previews, cancellation, object URL cleanup,
responsive media, adaptive streaming and accessibility. Introduce WebRTC as optional context.

**19.21 Testing and Quality Strategy.** Unit, component, integration, contract, end-to-end and
visual tests; fixtures, mocking boundaries, accessibility, performance, test flakiness,
continuous integration and evidence-based acceptance.

**19.22 Observability, Reliability and Incident Diagnosis.** Logs, metrics, traces, correlation,
real-user monitoring, error boundaries, source maps, privacy-aware analytics, service-level
objectives, alerting, failure budgets, incident response and recovery.

**19.23 Feature Flags, Rollouts and Experimentation.** Separate deployment from release;
stable cohort assignment, kill switches, safe defaults, experiment measurement, guardrail
metrics, rollout rollback, entitlement versus experiment boundaries and flag cleanup.
This matches the existing published 19.23 chapter and preserves its URL and activities.

**19.24 Shipping, Evolving Systems and Organization-Scale Architecture.** Architecture Decision
Records, design reviews, migration plans, compatibility, staged rollouts, canaries, rollback,
deployment and preview strategy, technical debt, team collaboration and release ownership.
Include modular monoliths, micro-frontends, monorepos, package boundaries, shared dependencies,
design-system governance, team ownership, independently released features, dependency drift,
composition and operational trade-offs. These organization-scale topics are explicitly taught
in 19.24 rather than silently omitted when 19.23 was published as feature flags.

## Part 6 — End-to-end design cases

**19.25 Autocomplete and Search.** Requirements, accessible keyboard interaction, debounced
querying, cancellation, cache, ranking contract, stale results, empty/error states and tests.

**19.26 Social Feed.** Feed contracts, cursor pagination, virtual lists, media loading, engagement
mutations, ordering, deduplication, accessibility, privacy and measurement.

**19.27 Messaging Application.** Conversation model, history, real-time transport, reconnect,
optimistic send, delivery state, unread counts, notification behavior, privacy and offline queues.

**19.28 Large Analytics Dashboard.** Multi-tenant boundaries, filters, URL state, aggregated
data, pagination, chart rendering, virtualization, refresh strategies and performance budgets.

**19.29 E-Commerce and Checkout.** Catalogue, product details, search, cart authority, inventory
and pricing consistency, checkout retries, idempotency, payment boundaries, failure states,
internationalization, accessibility and security.

**19.30 Collaborative Editor and Capstone Review.** Document model, presence, version history,
concurrency, operational transformation and conflict-free replicated data types at a conceptual
level, reconnect and offline conflicts. Finish with a documented architecture, measured or
explicitly modeled budgets, trade-off analysis, verification plan and interview-style defense.

## Part 7 — Focused system design and production cases

**19.31 Complex Forms and Workflow Systems.** Multi-step and conditional forms, state machines,
schema and asynchronous validation, field dependencies, dynamic arrays, draft persistence,
unsaved changes, accessible error summary, internationalized input, autosave races,
concurrent edits, idempotent submission and recovery. Design an onboarding workflow.

**19.32 Browser Interoperability and Embedded Experiences.** Feature detection, compatibility
targets, progressive enhancement, polyfills versus transpilation, Web Components and shadow
DOM, cross-origin frames, sandboxing, postMessage with origin and source validation, cross-tab
communication using BroadcastChannel or storage events, workers, lifecycle and cleanup.
Design a safely embedded widget with a fallback.

**19.33 Reusable Component Systems and Low-Level Design.** Design a component contract, state
transition table, composition, slots, controlled/uncontrolled APIs, headless logic,
accessible combobox, modal, toast and data-table primitives. Cover focus restoration,
keyboard navigation, pointer interaction, overlay layering, internationalization, design
tokens, backward compatibility and component contract tests.

**19.34 Collaborative Task Board.** Design a board, columns, cards, users and memberships.
Normalize shared entities; keep list order separately. Compare integer reordering with
fractional indexing and LexoRank-style ordering, including precision and rebalancing.
Use intent-based move requests, version checks, optimistic rollback, accessible drag-and-drop,
reconnection, idempotent event processing and virtualization. Compare simultaneous edits.

**19.35 Multi-Tenant Workspace and Entitlements.** Design a configurable Software as a Service
(SaaS) workspace with roles, plans, capabilities, feature flags and route/navigation visibility.
Keep authorization authoritative on the server; model entitlement responses and revocation,
tenant-scoped queries and caches, tenant switching, permission-denied states, white-label
configuration and contract tests. Distinguish hiding a feature from enforcing access.

**19.36 File Explorer and Resumable Transfers.** Model a file tree, breadcrumbs, selection,
virtualized folders, permissions, search, upload queues, chunked transfers, resumable
uploads, cancellation, signed upload/download contracts, progress, preview lifecycle and
object URL cleanup. Exercise retry, quota, conflicting rename and expired-link cases.

**19.37 Streaming AI Chat Interface.** Design conversations and message identities, streamed
text and incremental decoding, cancellation, retries, interrupted and partial responses,
safe Markdown rendering, scroll anchoring, token/context limits, user consent and error
states. Separate a browser transport from server-side provider credentials and authorization.
Use a deterministic mock stream; no external model or credentials required.

**19.38 High-Level Architecture and Production Capstone.** Choose a substantial application.
Document functional and non-functional requirements, capacity estimates, system and
component diagrams, domain model, API contracts, state ownership, rendering and cache
strategy, failure modes, security, accessibility, tests, deployment and monitoring.
Compare two plausible designs with evidence and an Architecture Decision Record (ADR).
Defend the design and implement a critical end-to-end slice before final Module 19 acceptance.

## Coverage refinement within existing chapters

The following are explicit acceptance targets, not additional published chapters. Teach the
concept in its owning chapter and link to it from later cases instead of repeating the lesson.

- **19.01–19.05:** Compare RADIO with CCDAO (Collect information, Component structure, Data
  modeling, API design, Optimization strategies); evolve a small component as requirements
  grow; clarify domain language, minimum user journeys, server-owned entitlement policy,
  state transitions, selector granularity, data identity, snapshots and data reconstruction.
- **19.06:** Over-fetching and under-fetching, Backend for Frontend (BFF), stable intent-based
  writes, OpenAPI and generated client concepts, gRPC-Web constraints and webhooks as
  server-to-server communication rather than a browser push transport.
- **19.07:** Request identity, AbortController cleanup, stale-response guards, concurrency
  limits, dependent requests and safe, intent-driven prefetch.
- **19.08:** Cache-Control, ETag, If-None-Match, Last-Modified, If-Modified-Since, Vary,
  conditional 304 responses, shared/private caching, cache keys and tenant isolation.
- **19.09:** Temporary IDs, acknowledgement ordering, concurrent optimistic mutations,
  reconciliation, duplicate events and rollback that does not erase subsequent edits.
- **19.10:** Build a small Server-Side Rendering (SSR) and hydration example before using a
  framework; server/browser entry points, hydration mismatch and scroll restoration.
- **19.11–19.12:** Frame budgets, layout thrashing, memory leaks, heap profiling, bundle
  graphs, side-effect and dynamic-import boundaries, prefetch costs and build/CI budgets.
- **19.13:** Stable cursor pagination, query reset, duplicate items, scroll anchoring,
  variable-height measurement and focus preservation in virtualized interfaces.
- **19.14–19.16:** Headless contracts, keyboard alternatives to drag-and-drop, accessible
  comboboxes and live regions, locale-aware search and responsive motion.
- **19.17:** Role- and attribute-based access, entitlement versus feature flag, OAuth and
  OpenID Connect, Proof Key for Code Exchange (PKCE), Trusted Types, Subresource Integrity
  (SRI), Permissions Policy, iframe protection and server-side request forgery risks in
  frontend server layers. Use local defensive examples only.
- **19.18–19.19:** Publish/subscribe, event IDs, replay and idempotency, optimistic echo
  reconciliation, cross-tab invalidation, storage eviction and migration, offline replay,
  service worker update compatibility and fallback when background sync is unavailable.
- **19.20:** Downloads, range requests, media buffering and adaptive playback, streaming
  text, browser graphics fundamentals (SVG and Canvas), animation performance and cleanup.
- **19.21–19.22:** Mock Service Worker (MSW) versus local fake API, latency and fault injection,
  contract drift, nested error boundaries, asynchronous errors, telemetry sampling, redaction
  and release correlation; distinguish field measurements from synthetic checks.
- **19.23–19.24:** Build-time and runtime integration, module federation as an option, shared
  runtime versions, cross-application events, plugin boundaries, architecture migration
  strategies and rollback drills.
- **19.25–19.30:** Apply these concepts to the original six cases; include explicit low-level
  component design and high-level trade-offs. Chapter 19.30 is a design review checkpoint,
  not the final acceptance gate; the expanded capstone follows in 19.38.

## Continuous practice

Use one original, cumulative task-workspace lab as a thread through the module. Start with
a small task selector and board. Progress through domain relationships, normalized state,
mock and local API integration, search, pagination, caching, optimistic writes, real-time
events, entitlement checks, offline recovery, accessibility, measurement and release.
The existing catalogue examples remain valid; relate each exercise to the workspace when
useful. Introduce only the minimum server functionality necessary to observe frontend behavior.
Save reproducible Git checkpoints and failure fixtures as the lab is implemented; do not
describe a future checkpoint as available until it exists.

Reference used for this revision: Juntao Qiu, [Frontend System Design Essentials](https://leanpub.com/frontend-system-design-essentials),
Community Edition, April 26, 2026. The available chapters and contents informed the additional
coverage and progressive teaching approach; some implementation sections are omitted from
that edition. Write original explanations, exercises and code, and verify technical claims
against primary documentation. No reproduction of the book or inaccessible paid content.

## Completion criteria

- Every chapter follows the [chapter authoring standard](CURRICULUM-STANDARD.md): define terms,
  show realistic inputs and outputs, explain design decisions, cover errors, practice and assessment.
- Include meaningful interactive experiments, code or diagrams where they clarify behavior, and
  relevant optional videos after title, creator, content, captions and real playback review.
- Each design case includes requirements and scope, component architecture, data ownership,
  interface contracts, request and state transitions, failure paths, scale estimates, security,
  accessibility, performance, trade-offs, testing and an explicit assessment rubric.
- Keep links, stable identifiers, handbook search, progress and published registry consistent.
  Do not link to unpublished chapter routes. Verify required checks and manual acceptance.
- Assess practical design reasoning, not simply completion buttons or time spent. Return to
  Chapter 01.04 when all 38 chapters and the Module 19 assessment are accepted.
- Specialized graphics, embedded browsers, native mobile internals and advanced distributed
  algorithms remain optional extensions. Review omissions and new standards before extending scope.
