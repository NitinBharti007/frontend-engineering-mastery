/** Browser-only preview. The iframe has an opaque origin and creates a disposable worker. */
export type PreviewMode = "lesson" | "test";
export type PreviewResult = {
  logs: string[];
  tests: { name: string; pass: boolean }[];
  error?: string;
};

export const lessonCode = [
  "function createCounter() {",
  "  let count = 0;",
  "  return () => ++count;",
  "}",
  "",
  "const next = createCounter();",
  "console.log(next());",
  "console.log(next());",
].join("\n");

export const challengeCode = [
  "function removeDuplicates(arr) {",
  "  // Write your implementation here.",
  "  return arr;",
  "}",
].join("\n");

export const referenceSolution = [
  "function removeDuplicates(arr) {",
  "  return [...new Set(arr)];",
  "}",
].join("\n");

export const caseNames = [
  "Repeated numbers",
  "All duplicates",
  "Empty array",
  "Repeated strings",
  "Mixed values & order",
] as const;

function failure(error: string): PreviewResult {
  return { logs: [], tests: [], error };
}

function normalize(value: unknown, mode: PreviewMode): PreviewResult {
  if (!value || typeof value !== "object") return failure("Invalid preview response.");
  const data = value as Partial<PreviewResult>;
  const logs = Array.isArray(data.logs)
    ? data.logs
        .filter((line): line is string => typeof line === "string")
        .slice(0, 100)
        .map((line) => line.slice(0, 1000))
    : [];
  if (typeof data.error === "string") return { logs, tests: [], error: data.error.slice(0, 2000) };
  if (mode === "lesson") return { logs, tests: [] };
  if (!Array.isArray(data.tests) || data.tests.length !== caseNames.length) {
    return failure("Invalid test response.");
  }
  return {
    logs,
    tests: caseNames.map((name, i) => ({
      name,
      pass: data.tests?.[i]?.name === name && data.tests[i]?.pass === true,
    })),
  };
}

/** Local results are untrusted, not a production grader. No application data enters the frame. */
export function runPreview(
  code: string,
  mode: PreviewMode,
  signal: AbortSignal,
): Promise<PreviewResult> {
  if (signal.aborted) return Promise.resolve(failure("Run cancelled."));
  if (code.length > 16_000)
    return Promise.resolve(failure("Keep the example below 16,000 characters."));
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.title = "Isolated JavaScript preview";
    frame.hidden = true;
    frame.setAttribute("sandbox", "allow-scripts");
    frame.referrerPolicy = "no-referrer";
    const id = crypto.randomUUID();
    let finished = false;
    let timer = 0;
    function finish(result: PreviewResult) {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      window.removeEventListener("message", receive);
      signal.removeEventListener("abort", abort);
      frame.remove();
      resolve(result);
    }
    function abort() {
      finish(failure("Run cancelled."));
    }
    function receive(event: MessageEvent) {
      if (event.source !== frame.contentWindow || event.origin !== "null") return;
      const message = event.data;
      if (message?.kind === "fem-ready") {
        frame.contentWindow?.postMessage({ kind: "fem-run", id, code, mode }, "*");
      } else if (message?.kind === "fem-result" && message.id === id) {
        finish(normalize(message.result, mode));
      }
    }
    window.addEventListener("message", receive);
    signal.addEventListener("abort", abort, { once: true });
    timer = window.setTimeout(
      () => finish(failure("Preview stopped or unavailable. Check for an infinite loop.")),
      5000,
    );
    frame.src = "/learning-preview/runner.html";
    document.body.append(frame);
  });
}
