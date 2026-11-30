export type SearchScenario = "success" | "empty" | "unavailable" | "out-of-order";
type Product = { name: string; price: string };
type Result = { query: string; items: Product[]; failed: boolean };
type Event =
  { kind: "submit"; id: number; query: string } | { kind: "reply"; id: number; result: Result };

const keyboard = { name: "Mechanical keyboard", price: "Rs. 1,299" };
const mouse = { name: "Wireless mouse", price: "Rs. 799" };

function eventsFor(scenario: SearchScenario): Event[] {
  const first: Event = { kind: "submit", id: 1, query: "keyboard" };
  const response: Event = {
    kind: "reply",
    id: 1,
    result: { query: "keyboard", items: [keyboard], failed: false },
  };
  if (scenario === "out-of-order") {
    return [
      first,
      { kind: "submit", id: 2, query: "mouse" },
      { kind: "reply", id: 2, result: { query: "mouse", items: [mouse], failed: false } },
      response,
    ];
  }
  if (scenario === "empty" || scenario === "unavailable") {
    return [
      first,
      {
        kind: "reply",
        id: 1,
        result: { query: "keyboard", items: [], failed: scenario === "unavailable" },
      },
    ];
  }
  return [first, response];
}

type RequestState = {
  id: number;
  query: string;
  status: "pending" | "received" | "ignored" | "failed";
};

type Snapshot = {
  query: string;
  resultQuery: string;
  requestId: number;
  phase: "idle" | "loading" | "success" | "empty" | "error";
  items: Product[];
  requests: RequestState[];
  event: string;
  explanation: string;
};

export function searchTimeline(scenario: SearchScenario, protect: boolean) {
  const initial: Snapshot = {
    query: "",
    resultQuery: "",
    requestId: 0,
    phase: "idle",
    items: [],
    requests: [],
    event: "Ready to search",
    explanation: "No request has been submitted yet.",
  };
  const timeline = [initial];
  let state = initial;

  for (const event of eventsFor(scenario)) {
    if (event.kind === "submit") {
      state = {
        query: event.query,
        resultQuery: "",
        requestId: event.id,
        phase: "loading",
        items: [],
        requests: [...state.requests, { id: event.id, query: event.query, status: "pending" }],
        event: "Request " + event.id + " sent: " + event.query,
        explanation: "The screen keeps the query and shows loading while waiting for a reply.",
      };
    } else if (protect && state.requestId !== event.id) {
      state = {
        ...state,
        requests: state.requests.map((request) =>
          request.id === event.id ? { ...request, status: "ignored" } : request,
        ),
        event: "Late response " + event.id + " ignored",
        explanation: "Its request ID differs from the latest request. Keep the current results.",
      };
    } else {
      const { query, items, failed } = event.result;
      let explanation = "The current request returned a matching product.";
      if (failed)
        explanation = "The service returned an error. Preserve the input and allow retry.";
      else if (!items.length) explanation = "The service replied successfully with no matches.";
      else if (query !== state.query) explanation = "A stale response replaced the newer results.";
      state = {
        ...state,
        resultQuery: query,
        items,
        requests: state.requests.map((request) =>
          request.id === event.id
            ? { ...request, status: failed ? "failed" : "received" }
            : request,
        ),
        phase: failed ? "error" : items.length ? "success" : "empty",
        event: "Response " + event.id + ": " + (failed ? "503" : "200 OK"),
        explanation,
      };
    }
    timeline.push(state);
  }
  return timeline;
}
