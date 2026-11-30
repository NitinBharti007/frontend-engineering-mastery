# Frontend engineering mastery — coverage map

This is a planned topic inventory, not a list of completed lessons. Expand it during chapter review
and record any gaps. Stable module IDs follow src/lib/curriculum.ts. Each module ends with applied
practice and a cumulative assessment; topics build from beginner through intermediate and advanced.

## Volume 01 — Web, HTML & CSS

### 01 — Web & internet fundamentals

Internet versus Web; LAN/WAN, Wi-Fi, ISP, packets, IP addressing (IPv4/IPv6), ports, routing, NAT,
TCP, UDP, QUIC, latency, bandwidth and throughput; client/server and distributed services;
URL parsing, encoding, relative references, domains, registrars, DNS records, recursion and TTL;
HTTP semantics, HTTPS/TLS, certificates, ALPN and HTTP versions; methods, idempotency, headers,
status, negotiation, compression, redirects, APIs; browser navigation, parsing, DOM/CSSOM, layout,
paint, compositing, loading priorities, document lifecycle; cookies, sessions, storage, partitions;
origin/site, CORS, preflights and browser boundaries; caches, validators, CDN, proxies and network
timings; DevTools Network/Performance, diagnostic workflow; build and diagnose a small web app.

### 02 — HTML mastery

Document structure, doctype, metadata, language, headings, sections, landmarks, text and lists;
links, URL resolution, images, responsive images, figures, SVG, audio/video and captions;
tables, accessible forms, labels, fieldsets, input types, constraint validation, submission;
buttons versus links, details/dialog/popover, focus, keyboard, semantics and ARIA limitations;
embedding, sandboxing, lazy loading, resource hints, progressive enhancement, SEO and structured
data; internationalization, right-to-left text, screen reader practice; build an accessible form.

### 03 — CSS mastery

Selectors, combinators, pseudo-classes/elements, specificity, cascade origins/layers, inheritance,
computed values, custom properties, units, sizing, box model, margin collapse, normal flow,
display, positioning, stacking contexts, overflow, scroll behavior, logical properties;
Flexbox, Grid, subgrid, intrinsic sizing, aspect ratio, object fit; responsive design, breakpoints,
media/container queries, fluid typography, color spaces, gradients, borders, shadows, typography;
transforms, transitions, keyframes, motion preferences, compositing; themes, tokens, focus,
contrast, forced colors, print styles; CSS architecture, CSS Modules, utility CSS, debugging and
performance; build responsive accessible layouts from designs.

## Volume 02 — JavaScript engineering

### 04 — JavaScript fundamentals

Syntax, values, types, variables, coercion, equality, operators, control flow, loops, functions,
parameters, return values, arrays, objects, destructuring, rest/spread, strings, numbers, BigInt,
Date, Math, JSON, Map/Set basics, exceptions, modules, strict mode, immutability and readable code.
Work through real inputs, output predictions, transformations and small features.

### 05 — Advanced JavaScript

Execution contexts, call stack, lexical environments, hoisting, TDZ, scope, closures, this,
call/apply/bind, prototypes, classes, private fields, descriptors, getters/setters, symbols,
iterators/generators, Proxy/Reflect, functional patterns, composition, references, shallow/deep
copy, structuredClone, garbage collection, WeakMap/WeakSet, memory leaks, module resolution,
ESM versus CommonJS, error boundaries of functions, design patterns and profiling.

### 06 — Asynchronous JavaScript

Callbacks, event loop, tasks/microtasks, promises, async/await, error propagation, Promise
combinators, sequential versus parallel execution, concurrency limits, cancellation, AbortSignal,
timeouts, retries/backoff/jitter, race conditions, stale responses, debouncing, throttling,
streams, async iterators, workers, message channels, scheduling, backpressure and async testing.

### 07 — DOM & browser APIs

DOM tree, selection, creation, mutation, attributes/properties, events, bubbling/capture,
delegation, default actions, focus, forms, custom events, observer APIs, animation frames,
Fetch, XHR legacy, FormData, URL, History, Clipboard, storage, IndexedDB, File/Blob,
Canvas/SVG, Web Components, shadow DOM, workers, service workers, Cache API, PWA/offline,
WebSocket, SSE, BroadcastChannel, cross-origin postMessage, feature detection, polyfills,
permissions and browser compatibility. Build an accessible vanilla JS app.

## Volume 03 — TypeScript & problem solving

### 08 — Problem solving & DSA

Problem decomposition, invariants, time/space complexity, arrays, strings, hashing, sets,
two pointers, sliding windows, prefix sums, stacks, queues, linked lists, recursion, sorting,
binary search, trees, heaps, graphs, BFS/DFS, greedy, dynamic programming, backtracking;
frontend applications such as tree menus, tries for autocomplete, scheduling, pagination,
least-recently-used cache eviction, undo/redo, fractional ordering and event deduplication.
Include test cases, edge cases, brute-force and improved solutions.

### 09 — Complete TypeScript

Type inference, annotations, primitives, unions/intersections, literals, unknown/never/any,
interfaces, aliases, structural typing, narrowing, guards, discriminated unions, generics,
constraints, keyof, typeof, indexed access, mapped/conditional/template literal types, infer,
utility types, satisfies, readonly, variance, overloads, declarations, module resolution,
tsconfig, strictness, runtime validation, API contracts, React types and type-level trade-offs.

### 10 — Professional development tooling

Terminal, files, environment variables, package managers, lockfiles, semver, dependency graphs,
Git commits, branches, merges, rebase, conflicts, worktrees, bisect, PRs and review; linting,
formatting, hooks, compiler/transpiler, ESM, bundlers, code splitting, tree shaking, source maps,
dev servers, browser DevTools, monorepos, CI pipelines, artifacts, release strategies,
environment isolation, deployment and rollback. Build and maintain a reproducible project.

## Volume 04 — React engineering

### 11 — React fundamentals

JSX, component composition, props, state, render purity, events, conditional rendering, lists,
keys, forms, controlled/uncontrolled inputs, state snapshots, batching, derived state,
lifting state, context, refs, effects and cleanup, custom hooks, accessible components and
component testing. Build a feature without unnecessary effects or global state.

### 12 — Advanced React

Render/commit phases, reconciliation, identity, scheduling, transitions, deferred values,
Suspense, lazy loading, error boundaries, portals, composition patterns, compound components,
headless components, reducers, context performance, memoization and measurement, external stores,
optimistic UI, server/client boundaries, hydration, streaming, compiler/version implications,
hook rules, race conditions, memory cleanup and profiling.

### 13 — State management & API integration

Local versus shared versus URL versus server state, reducers, context, external stores,
query keys, cache lifetimes, invalidation, optimistic mutations, rollback, request deduplication,
pagination, infinite scroll, filtering, cancellation, retries, errors, REST, GraphQL fundamentals,
WebSocket/SSE updates, schema validation, auth/session integration, offline strategies and
accessible loading/empty/error states. Compare library choices using actual requirements.

## Volume 05 — Next.js & modern frontend

### 14 — Next.js mastery

App Router, layouts/templates, segments, dynamic routes, search params, loading/error/not-found,
server and client components, serialization, server actions, route handlers, form mutations,
static/dynamic rendering, streaming, Suspense, caching and invalidation, version-specific cache
semantics, hydration, metadata, sitemap/robots, images/fonts, middleware/proxy, authentication,
authorization, data access boundaries, internationalization, deployment runtimes and observability.
Build and deploy an authenticated app with safe data access and production acceptance checks.

### 15 — UI engineering & design systems

Design principles, typography, color, spacing, grids, hierarchy, semantic tokens, themes,
component APIs, variants, composition, responsive behavior, forms, tables, overlays, focus
management, accessible widgets, keyboard interaction, loading/skeleton/empty/error states,
motion design, reduced motion, SVG, component documentation, Storybook concepts, visual regression,
design-to-code collaboration, localization and system governance.

## Volume 06 — Testing, performance & security

### 16 — Frontend testing

Test strategy, unit/integration/component/E2E, assertions, fixtures, test doubles, dependency
injection, user-centric testing, async testing, fake timers, accessibility automation,
keyboard/screen-reader manual checks, API contract tests, network mocking, visual regression,
coverage interpretation, Mock Service Worker (MSW), latency and fault injection, flakiness,
isolation, CI parallelism, debugging and production smoke
tests. Test meaningful user outcomes rather than implementation details.

### 17 — Frontend performance

Lab versus field metrics, Core Web Vitals, LCP/INP/CLS, TTFB, TBT, network waterfalls, critical
rendering path, resource hints, caching/CDN, compression, images/fonts, JavaScript budgets,
code splitting, lazy loading, long tasks, scheduling, workers, DOM/layout costs, virtualization,
React profiling, memory profiling, bundle analysis, Lighthouse, performance budgets, RUM,
monitoring and regression investigation. Measure before and after on representative devices.

### 18 — Frontend security

Trust boundaries, threat modeling, authentication versus authorization, sessions, token
storage trade-offs, XSS, safe DOM APIs, output encoding, sanitization, CSRF, CORS, CSP,
Trusted Types, clickjacking, open redirects, mixed content, HTTPS, cookie attributes,
dependency/supply-chain risk, secrets, server-side access enforcement, input validation,
privacy, sensitive logging, rate limits, abuse prevention and security headers; Subresource
Integrity, Permissions Policy, iframe sandboxing and safe messaging, server-side request forgery
in frontend server layers, entitlement revocation and tenant-scoped caches. Use harmless
local fixtures, test defenses, and never target real systems without authorization.

## Volume 07 — Architecture & senior engineering

### 19 — System design & architecture

Requirements, constraints, nonfunctional goals, feature boundaries, modularity, dependency
direction, layered/feature-based architecture, data contracts, caching consistency, state
ownership, routing, error recovery, offline/realtime, multi-tenant boundaries, large lists,
internationalization, accessibility at scale, SSR/CSR/SSG trade-offs, micro-frontends and
monorepos, observability, performance budgets, incident diagnosis, migrations, ADRs, API
collaboration, scaling teams and rollout strategies. Compare solutions with explicit trade-offs.

Explicit extensions: CCDAO, domain-driven modeling, entitlement policy, intent-based API
contracts, concurrent optimistic mutations, accessible drag-and-drop, fractional ordering,
embedded and cross-tab systems, complex forms, reusable component contracts, resumable
transfers, streaming interfaces and a final architecture capstone. See the
[38-chapter system design curriculum](SYSTEM-DESIGN-CURRICULUM.md) for the expanded
Module 19 coverage and acceptance criteria. Module 19 is the current priority; Module 01 resumes
after its completion.

## Volume 08 — Interviews & projects

### 20 — Senior engineer skills & interviews

Frontend coding, JavaScript/TypeScript/React interviews, browser questions, debugging exercises,
machine coding, accessible components, system design cases, code review, refactoring, estimates,
technical writing, product collaboration, mentoring, ownership, incident response, release
communication and ethical engineering. Capstones: accessible vanilla app, React data dashboard,
production Next.js app and a documented architecture/performance/security review. Assess actual
work rather than time spent or self-reported completion alone.

## Coverage maintenance

Use the inventory at each milestone to identify prerequisites and omissions. Keep optional
specializations such as WebGL/WebGPU, WebRTC, advanced graphics, embedded browsers and
framework-specific ecosystems on a separate backlog when the core path does not require them.
Add new platform capabilities only after checking browser support and primary documentation.
