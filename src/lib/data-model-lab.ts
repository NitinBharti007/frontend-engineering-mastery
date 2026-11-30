export type Product = { id: string; name: string; priceInPaise: number };
export type Row = { product: Product; quantity: number };

export const sampleProduct: Product = {
  id: "p-42",
  name: "Mechanical keyboard",
  priceInPaise: 129900,
};

export function comparePriceCopies(price: number, normalized: boolean) {
  const product = { ...sampleProduct, priceInPaise: price };
  const cartProduct = normalized ? product : sampleProduct;
  return {
    catalogue: product,
    cart: { product: cartProduct, quantity: 2 },
    saved: normalized ? product : sampleProduct,
  };
}

export function parseProduct(value: unknown): Product {
  if (typeof value !== "object" || value === null) {
    throw new Error("Expected a product object");
  }
  if (!("id" in value) || typeof value.id !== "string" || !value.id.trim()) {
    throw new Error("Expected a nonempty product ID");
  }
  if (!("name" in value) || typeof value.name !== "string" || !value.name.trim()) {
    throw new Error("Expected a nonempty product name");
  }
  if (
    !("priceInPaise" in value) ||
    typeof value.priceInPaise !== "number" ||
    !Number.isSafeInteger(value.priceInPaise) ||
    value.priceInPaise < 0
  ) {
    throw new Error("Expected a nonnegative integer price in paise");
  }
  return { id: value.id, name: value.name, priceInPaise: value.priceInPaise };
}

export function normalizeProducts(products: readonly Product[]) {
  const byId = new Map<string, Product>();
  const ids: string[] = [];
  for (const product of products) {
    if (!byId.has(product.id)) ids.push(product.id);
    byId.set(product.id, product);
  }
  return { byId, ids };
}

export function selectProduct(byId: ReadonlyMap<string, Product>, id: string): Product | undefined {
  return byId.get(id);
}
