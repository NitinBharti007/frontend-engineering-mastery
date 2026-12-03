/* Original bounded local browser experiment. No network or user data. */
self.addEventListener("message", (event) => {
  if (event.data !== "run") return;
  const start = performance.now();
  const rows = Array.from({ length: 100000 }, (_, index) => ({
    id: index + 1,
    priority: (index + 1) % 5,
  }));
  const matches = rows.filter((row) => row.id % 2 === 0);
  matches.sort((a, b) => b.priority - a.priority || b.id - a.id);
  self.postMessage({
    scanned: rows.length,
    count: matches.length,
    first: matches.slice(0, 3).map((row) => row.id),
    elapsed: performance.now() - start,
  });
});
