# Local compression checkpoint

From the repository root using Node.js 24, run:

```bash
node examples/delivery/compression.mjs
```

The program creates a small fictional public catalogue, converts its JSON to UTF-8 bytes, compresses the same bytes using Gzip and Brotli, and checks that each decompressed result matches the original bytes. Both equality checks should be true. The repeated text in this fixture should compress well; exact sizes depend on the compressor and settings. Do not treat them as a website benchmark or assume Brotli always wins.

Change the product count and descriptions, then compare the results. Synchronous compression is appropriate for this small local exercise. Production services should evaluate precompression, settings, and asynchronous or streaming work rather than blocking the main thread for large requests. No network, customer data or new dependency is required.
