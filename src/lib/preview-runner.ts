/** Browser-only preview. The iframe has an opaque origin and creates a disposable worker. */
import {
  challengeSpecs,
  normalizePreview,
  previewFailure,
  type PreviewMode,
  type PreviewResult,
} from "./practice-model";

export type { PreviewMode, PreviewResult } from "./practice-model";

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

export const challengeCode = challengeSpecs.test.starter;
export const referenceSolution = challengeSpecs.test.solution;
export const caseNames = challengeSpecs.test.cases.map(({ name }) => name);

/** Local results are untrusted, not a production grader. No application data enters the frame. */
export function runPreview(
  code: string,
  mode: PreviewMode,
  signal: AbortSignal,
): Promise<PreviewResult> {
  if (signal.aborted) return Promise.resolve(previewFailure("Run cancelled."));
  if (code.length > 16_000)
    return Promise.resolve(previewFailure("Keep the example below 16,000 characters."));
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
      finish(previewFailure("Run cancelled."));
    }
    function receive(event: MessageEvent) {
      if (event.source !== frame.contentWindow || event.origin !== "null") return;
      const message = event.data;
      if (message?.kind === "fem-ready") {
        frame.contentWindow?.postMessage(
          {
            kind: "fem-run",
            id,
            code,
            mode,
            cases: mode === "lesson" ? [] : challengeSpecs[mode].cases,
          },
          "*",
        );
      } else if (message?.kind === "fem-result" && message.id === id) {
        finish(normalizePreview(message.result, mode));
      }
    }
    window.addEventListener("message", receive);
    signal.addEventListener("abort", abort, { once: true });
    timer = window.setTimeout(
      () => finish(previewFailure("Preview stopped or unavailable. Check for an infinite loop.")),
      5000,
    );
    frame.src = "/learning-preview/runner.html";
    document.body.append(frame);
  });
}
