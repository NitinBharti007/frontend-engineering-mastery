"use client";

import { useState } from "react";

type Scale = "mvp" | "growth" | "enterprise";
type Priority = "speed" | "isolation" | "reliability";

const advice: Record<
  Scale,
  Record<Priority, { architecture: string; reason: string; risk: string }>
> = {
  mvp: {
    speed: {
      architecture: "Modular monolith",
      reason: "One deployment and clear feature boundaries reduce coordination overhead.",
      risk: "A shared codebase still needs ownership rules.",
    },
    isolation: {
      architecture: "Modular monolith with tenant-scoped APIs",
      reason: "Server authorization and scoped query keys matter more than splitting services.",
      risk: "Frontend hiding is never sufficient for access control.",
    },
    reliability: {
      architecture: "Modular monolith with robust observability",
      reason: "Error boundaries, retry contracts, and rollback plans solve common failures.",
      risk: "Avoid unnecessary infrastructure before measuring demand.",
    },
  },
  growth: {
    speed: {
      architecture: "Modular monolith with feature teams",
      reason: "Independent modules and shared design tokens keep delivery fast.",
      risk: "Avoid a global store that couples unrelated teams.",
    },
    isolation: {
      architecture: "Workspace-scoped modules and backend authorization",
      reason: "Explicit tenancy and cache partitioning prevent cross-workspace confusion.",
      risk: "Stale permissions must be rechecked on the server.",
    },
    reliability: {
      architecture: "BFF with resilient client caches",
      reason:
        "A backend-for-frontend can centralize aggregation, auth, and consistent error contracts.",
      risk: "The BFF becomes an availability dependency.",
    },
  },
  enterprise: {
    speed: {
      architecture: "Domain-owned frontend modules",
      reason: "Clear contracts let teams work independently without premature microfrontends.",
      risk: "Cross-team versioning still requires governance.",
    },
    isolation: {
      architecture: "Domain-owned modules with strict policy boundaries",
      reason: "Tenant-aware APIs, audit trails, and scoped caches protect sensitive workflows.",
      risk: "Distributed authorization policies can drift.",
    },
    reliability: {
      architecture: "Domain-owned frontend with staged delivery",
      reason:
        "Canary releases, observability, graceful degradation, and tested recovery support high availability.",
      risk: "More infrastructure increases operational complexity.",
    },
  },
};

export function ArchitectureTradeoffLab() {
  const [scale, setScale] = useState<Scale>("mvp");
  const [priority, setPriority] = useState<Priority>("speed");
  const result = advice[scale][priority];

  return (
    <section aria-label="Architecture tradeoff lab" className="core-panel mdx-interaction">
      <h3>Interactive lab: choose an architecture</h3>
      <p>
        Change the product scale and main constraint. The recommendation updates with its reasoning
        and a trade-off. There is no universally correct architecture.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          Product scale
          <select value={scale} onChange={(event) => setScale(event.target.value as Scale)}>
            <option value="mvp">MVP · 3 developers</option>
            <option value="growth">Growth · 12 developers</option>
            <option value="enterprise">Enterprise · 60 developers</option>
          </select>
        </label>
        <label>
          Main priority
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value as Priority)}
          >
            <option value="speed">Delivery speed</option>
            <option value="isolation">Tenant isolation</option>
            <option value="reliability">Production reliability</option>
          </select>
        </label>
      </div>
      <div role="status" className="rounded-lg border p-3">
        <p>
          <strong>Suggested architecture:</strong> {result.architecture}
        </p>
        <p>
          <strong>Why:</strong> {result.reason}
        </p>
        <p>
          <strong>Watch out:</strong> {result.risk}
        </p>
      </div>
      <p>
        Try Enterprise + Reliability, then MVP + Speed. Notice how the operational cost of
        complexity changes. Explain your own decision before copying a recommendation.
      </p>
    </section>
  );
}
