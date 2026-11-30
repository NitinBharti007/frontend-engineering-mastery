export type CatalogStrategy = "local" | "server";

/** Illustrative metadata-only comparison, not measured network or memory consumption. */
export function catalogEstimate(records: number, strategy: CatalogStrategy) {
  const pageSize = Math.min(20, records);
  const transferred = strategy === "local" ? records : pageSize;
  return {
    displayed: pageSize,
    transferred,
    bytes: transferred * 500,
    nextSearchRequests: strategy === "local" ? 0 : 1,
  };
}
