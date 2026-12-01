export type TaskStatus = "todo" | "in-progress" | "done";
export type Task = { id: string; title: string; status: TaskStatus; revision: number };
export type Role = "editor" | "viewer" | "guest";
export type LabRequest = { method: string; path: string; body: string; role: Role };
export type LabResponse = { status: number; body: unknown; tasks: Task[] };

export function initialTasks(): Task[] {
  return [
    { id: "t-1", title: "Design task API", status: "todo", revision: 1 },
    { id: "t-2", title: "Review data model", status: "done", revision: 1 },
  ];
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validStatus(value: unknown): value is TaskStatus {
  return value === "todo" || value === "in-progress" || value === "done";
}

export function parseTask(value: unknown): Task {
  if (
    !record(value) ||
    typeof value.id !== "string" ||
    !value.id.trim() ||
    typeof value.title !== "string" ||
    !value.title.trim() ||
    !validStatus(value.status) ||
    typeof value.revision !== "number" ||
    !Number.isSafeInteger(value.revision) ||
    value.revision < 1
  ) {
    throw new Error("Invalid task: check ID, title, status and revision.");
  }
  return { id: value.id, title: value.title, status: value.status, revision: value.revision };
}

/** Deterministic teaching fixture, not a real HTTP server or authorization mechanism. */
export function handleTaskRequest(tasks: Task[], request: LabRequest): LabResponse {
  const result = (status: number, body: unknown, next = tasks) => ({ status, body, tasks: next });
  const problem = (status: number, title: string) =>
    result(status, { type: "about:blank", status, title });

  if (request.role === "guest") return problem(401, "Sign in required");
  const list = request.path === "/tasks";
  const task = tasks.find((item) => request.path === "/tasks/" + item.id);
  const moving = tasks.find((item) => request.path === "/tasks/" + item.id + "/move");
  if (!list && !task && !moving) return problem(404, "Task not found");

  if (request.method === "GET" && list) return result(200, { items: tasks });
  if (request.method === "GET" && task) return result(200, task);

  if (request.method !== "POST" || !moving) return problem(405, "Method not allowed");
  if (request.role !== "editor") return problem(403, "Editor permission required");

  let body: unknown;
  try {
    body = JSON.parse(request.body);
  } catch {
    return problem(400, "Invalid JSON");
  }

  if (!record(body) || !validStatus(body.status) || !Number.isSafeInteger(body.expectedRevision)) {
    return problem(400, "Invalid move contract");
  }
  if (body.expectedRevision !== moving.revision) return problem(409, "Task revision changed");

  const updated: Task = { ...moving, status: body.status, revision: moving.revision + 1 };
  return result(
    200,
    updated,
    tasks.map((item) => (item.id === updated.id ? updated : item)),
  );
}

export type PayloadMode = "over" | "under" | "fit";

export function comparePayloads(mode: PayloadMode) {
  const product = {
    id: "p-42",
    name: "Keyboard",
    priceInPaise: 129900,
    description: "Compact keyboard with a detachable cable.",
    dimensions: { widthMm: 320, heightMm: 110 },
    tags: ["office", "wired", "accessories"],
  };
  const row = { id: product.id, name: product.name, priceInPaise: product.priceInPaise };
  const bodies =
    mode === "over"
      ? [product]
      : mode === "under"
        ? [{ id: product.id, name: product.name }, { priceInPaise: product.priceInPaise }]
        : [row];
  const payloads = bodies.map((body) => JSON.stringify(body));
  const bytes = payloads.reduce((sum, body) => sum + new TextEncoder().encode(body).length, 0);
  return { row, payloads, bytes, requests: bodies.length };
}

export function compareIntegration(useBff: boolean, memberServiceFails: boolean) {
  const tasks = initialTasks();
  const members = [{ id: "u-1", name: "Ravi" }];
  const upstream = [
    { path: "/tasks", status: 200, body: { items: tasks } },
    {
      path: "/members",
      status: memberServiceFails ? 503 : 200,
      body: memberServiceFails ? { title: "Member service unavailable" } : { items: members },
    },
  ];
  const board = { tasks, members: memberServiceFails ? null : members };
  const browser = useBff
    ? [{ path: "/board", status: 200, body: { ...board, partial: memberServiceFails } }]
    : upstream;
  return { browser, upstream, board, partial: memberServiceFails };
}
