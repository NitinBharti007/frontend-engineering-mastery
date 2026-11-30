# Module 19 — Frontend system design and architecture

Milestone 13 (issue #47) is the current priority. Module 01 is paused after Chapter 01.03.
The handbook remains in its original curriculum order. Each entry below is a coverage target,
not a claim of publication or mastery. The registry is the source of truth for published lessons.

## Part 1 — Design foundations

**19.01 Introduction to Frontend System Design.** Design purpose; frontend and backend boundaries;
requirements; high-level and low-level design; RADIO; client/server responsibilities; authority,
interfaces and trade-offs. Worked product catalogue; network-flow and catalogue-strategy labs.

**19.02 Requirements, Constraints and Capacity Estimation.** User journeys, scope, functional and
non-functional requirements, service-level indicators and objectives, latency/throughput,
concurrency, memory, bandwidth, traffic, budgets, acceptance criteria, cost and risk. Work through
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
contracts, derived selectors, nullability, ownership, versioning and pagination models.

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

**19.23 Architecture at Organization Scale.** Modular monoliths, micro-frontends, monorepos,
package boundaries, shared dependencies, design-system governance, team ownership, independently
released features, dependency drift, composition and operational trade-offs.

**19.24 Shipping and Evolving Systems.** Architecture Decision Records, design reviews,
migration plans, compatibility, feature flags, staged rollouts, canaries, rollback, deployment
and preview strategy, technical debt, team collaboration and release ownership.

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
  Chapter 01.04 when all 30 chapters and the Module 19 assessment are accepted.
- Specialized graphics, embedded browsers, native mobile internals and advanced distributed
  algorithms remain optional extensions. Review omissions and new standards before extending scope.
