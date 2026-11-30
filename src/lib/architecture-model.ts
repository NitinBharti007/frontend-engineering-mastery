export const architectureNodes = [
  { id: "products", label: "Product page", responsibility: "Show products" },
  { id: "cart", label: "Cart panel", responsibility: "Show cart items" },
  { id: "checkout", label: "Checkout summary", responsibility: "Show an estimated total" },
  { id: "pricing", label: "Cart pricing", responsibility: "Calculate the estimate" },
  { id: "search", label: "Catalogue logic", responsibility: "Find matching products" },
  { id: "data", label: "Product source", responsibility: "Read catalogue records" },
] as const;

type NodeId = (typeof architectureNodes)[number]["id"];
export type ArchitectureMode = "tangled" | "modular";
type Edge = readonly [consumer: NodeId, dependency: NodeId];

export const architectureEdges: Record<ArchitectureMode, readonly Edge[]> = {
  tangled: [
    ["cart", "pricing"],
    ["checkout", "pricing"],
    ["products", "cart"],
    ["search", "products"],
    ["data", "search"],
    ["pricing", "data"],
  ],
  modular: [
    ["cart", "pricing"],
    ["checkout", "pricing"],
    ["products", "search"],
    ["search", "data"],
  ],
};

/** An import graph, not a prediction of runtime bugs. Follow reverse dependencies. */
export function reviewImpact(mode: ArchitectureMode, changed: NodeId) {
  const visited = new Set<NodeId>([changed]);
  const queue = [changed];
  for (let index = 0; index < queue.length; index++) {
    const dependency = queue[index];
    for (const [consumer, target] of architectureEdges[mode]) {
      if (target === dependency && !visited.has(consumer)) {
        visited.add(consumer);
        queue.push(consumer);
      }
    }
  }
  return queue;
}

export function hasDependencyCycle(mode: ArchitectureMode) {
  const active = new Set<NodeId>();
  const done = new Set<NodeId>();

  function visit(node: NodeId): boolean {
    if (active.has(node)) return true;
    if (done.has(node)) return false;
    active.add(node);
    for (const [consumer, dependency] of architectureEdges[mode]) {
      if (consumer === node && visit(dependency)) return true;
    }
    active.delete(node);
    done.add(node);
    return false;
  }

  return architectureNodes.some(({ id }) => visit(id));
}

export type Product = { name: string; priceInPaise: number };
export type ProductSource = () => Product | null;
export type ProviderKind = "fixture" | "legacy" | "invalid" | "missing";

/** The external representation differs from the application's product contract. */
export function adaptProduct(value: unknown): Product | null {
  if (value === null) return null;
  if (typeof value !== "object" || !("label" in value) || !("amount" in value)) {
    throw new Error("Invalid product response");
  }
  if (
    typeof value.label !== "string" ||
    !value.label.trim() ||
    typeof value.amount !== "number" ||
    !Number.isSafeInteger(value.amount) ||
    value.amount < 0
  ) {
    throw new Error("Invalid product response");
  }
  return { name: value.label, priceInPaise: value.amount };
}

export function createProductSource(kind: ProviderKind): ProductSource {
  if (kind === "fixture") return () => ({ name: "Mechanical keyboard", priceInPaise: 129900 });
  if (kind === "legacy") return () => adaptProduct({ label: "Wireless mouse", amount: 79900 });
  if (kind === "missing") return () => adaptProduct(null);
  return () => adaptProduct({ label: "Wireless mouse", amount: "79900" });
}

export function readProduct(source: ProductSource) {
  try {
    const product = source();
    if (product === null) return { state: "empty" as const };
    return { state: "success" as const, product };
  } catch {
    return { state: "error" as const };
  }
}
