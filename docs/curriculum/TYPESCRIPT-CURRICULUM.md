# Module 09 — Complete TypeScript learning path

This is a plan, not a claim that all lessons are published. TypeScript remains Module 09 in the existing curriculum. Preserve existing chapter IDs, routes and learner progress.

## Teaching approach

Learn by fixing realistic frontend problems. Each substantial unit uses plain English, a motivating bug, a worked example with input and expected output, guided interaction, real TypeScript compiler feedback or an explicitly labeled simulation, common mistakes, practical ShopHub exercises and a concise revision. Keep explanations deep but approachable. Avoid decorative animations, repeated long quizzes and fake compiler demonstrations.

These eight units are **topic groups**, not eight new top-level app modules. Publish substantial lessons inside Module 09. Split a unit only when it improves readability and practice.

## 1. Getting comfortable with TypeScript

**Published:** 09.01 Introduction to TypeScript and Why It Exists — static checking, inference, compiler pipeline, type erasure and runtime validation.

**Next:** TypeScript Playground, local setup, tsc, tsconfig, strict mode, primitives, arrays, tuples, objects and inference. Practice: repair a checkout with string and numeric prices, inspect diagnostics and emitted JavaScript.

## 2. Designing application data

Aliases, interfaces, optional and readonly properties, structural typing, unions, intersections, literal types, nullability and object compatibility. Practice: model ShopHub products, cart items, users and orders.

## 3. Safe functions and changing states

Parameters, returns, callbacks, rest/default/optional arguments, overloads, function compatibility; narrowing with typeof, in, instanceof, equality and custom guards; discriminated unions, exhaustive never checks, unknown and any. Practice: safely handle loading, success and error states.

## 4. Generics and reusable contracts

Generic functions, types, interfaces and classes; constraints, defaults, keyof, typeof, indexed access, utility types and mapped types. Practice: a reusable paginated product API and typed lookup helper.

## 5. Advanced types with a purpose

Conditional types, infer, template literal types, satisfies, as const, variance, distributive conditions, recursion limits and maintainability trade-offs. Practice: compile-time-checked filters and application configuration.

## 6. TypeScript in production

Classes and inheritance where useful; modules, imports/exports, declarations, third-party types, strict compiler options, migration from JavaScript, API contracts, runtime validation, DTO/domain/view models, error modeling and testing. Practice: validate an unknown server response before using it.

## 7. TypeScript with React and Next.js

Props, events, hooks, forms, refs, reducers, context, generic components, server/client boundaries, route handlers and typed patterns for TanStack Query, Zustand and React Hook Form. Practice: ShopHub product listing, cart and checkout.

## 8. Build, debug and prove understanding

Cumulative ShopHub capstone: refactor unsafe JavaScript, design contracts, validate data, build typed React functionality, test failure cases and explain trade-offs. Finish with one comprehensive assessment and a revision sheet.

## Publication requirements

- Preserve the published 09.01 slug, activity IDs and progress data.
- Register new chapters using stable 09.xx IDs in `src/lib/curriculum.ts` and `content/handbook/typescript/meta.json`.
- Teach every new syntax with input, output or diagnostic, and the reason behind it.
- Never claim JavaScript execution is TypeScript type checking.
- Verify keyboard access, mobile widths, dark mode and reduced motion.
- Keep lessons useful without external videos; add reviewed visual references only where valuable.
- Run local formatting, lint, types, tests and build; confirm CI before merging.
- Keep planned versus published material clearly labeled.

## Progress

- [x] 09.01 — Introduction to TypeScript and Why It Exists
- [x] 09.02 — TypeScript Setup, Compiler and Foundational Types (implemented in PR; pending acceptance)
- [ ] Unit 2 — Designing application data
- [ ] Unit 3 — Safe functions and changing states
- [ ] Unit 4 — Generics and reusable contracts
- [ ] Unit 5 — Advanced types with a purpose
- [ ] Unit 6 — TypeScript in production
- [ ] Unit 7 — TypeScript with React and Next.js
- [ ] Unit 8 — Build, debug and prove understanding
