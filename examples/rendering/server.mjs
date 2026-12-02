import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { counterText } from "./counter.mjs";

export function renderDocument(count, expectedCount = count) {
  const text = counterText(count);
  counterText(expectedCount);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rendering checkpoint</title>
</head>
<body>
  <main id="counter" data-initial-count="${expectedCount}">
    <h1>TaskSpace counter</h1>
    <p id="counter-value">${text}</p>
    <button id="complete" type="button" disabled>Complete one task</button>
    <p id="counter-status" role="status">HTML ready; waiting for behavior.</p>
    <noscript>The count is readable, but the custom button needs JavaScript.</noscript>
  </main>
  <script type="module" src="/browser.mjs"></script>
</body>
</html>`;
}

export function createRenderingServer() {
  const assets = new Map([
    ["/counter.mjs", readFileSync(new URL("./counter.mjs", import.meta.url))],
    ["/browser.mjs", readFileSync(new URL("./browser.mjs", import.meta.url))],
  ]);

  return createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    const headers = {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'",
    };

    if (request.method !== "GET") {
      response.writeHead(405, {
        ...headers,
        Allow: "GET",
        "Content-Type": "text/plain; charset=utf-8",
      });
      response.end("Method not allowed");
      return;
    }
    const asset = assets.get(url.pathname);
    if (asset) {
      response.writeHead(200, { ...headers, "Content-Type": "text/javascript; charset=utf-8" });
      response.end(asset);
      return;
    }
    if (url.pathname !== "/") {
      response.writeHead(404, { ...headers, "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    response.writeHead(200, { ...headers, "Content-Type": "text/html; charset=utf-8" });
    response.end(renderDocument(2, url.searchParams.get("mismatch") === "1" ? 3 : 2));
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  createRenderingServer().listen(4178, "127.0.0.1", () => {
    console.log("Open http://127.0.0.1:4178");
  });
}
