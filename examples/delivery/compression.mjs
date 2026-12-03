import { Buffer } from "node:buffer";
import { brotliCompressSync, brotliDecompressSync, gzipSync, gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";

/** Small fictional public catalogue. */
export function measureCompression() {
  const products = Array.from({ length: 120 }, (_, index) => ({
    id: index + 1,
    name: "Mechanical keyboard",
    category: "Computer accessories",
    description: "A compact keyboard with reusable product information.",
    price: 1499,
  }));
  const original = Buffer.from(JSON.stringify(products), "utf8");
  const gzip = gzipSync(original);
  const brotli = brotliCompressSync(original);
  return {
    originalBytes: original.length,
    gzipBytes: gzip.length,
    brotliBytes: brotli.length,
    gzipMatches: gunzipSync(gzip).equals(original),
    brotliMatches: brotliDecompressSync(brotli).equals(original),
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.table(measureCompression());
}
