/** Local, deterministic teaching scenarios. None of these functions sends a network request. */
export type MutationFrame = {
  label: string;
  browser: string[];
  server: string[];
  status: string;
  detail: string;
  mood: "think" | "tap" | "wait" | "happy" | "worried" | "explain";
  message?: { direction: "down" | "up"; text: string };
};

export type SavePolicy = "optimistic" | "pessimistic" | "reject" | "unknown";

export function saveTrace(policy: SavePolicy): MutationFrame[] {
  const optimistic = policy !== "pessimistic";
  const rejected = policy === "reject";
  const unknown = policy === "unknown";
  const committed = rejected ? "todo · revision 1" : "done · revision 2";
  return [
    {
      label: "Ready",
      browser: ["Design task API · todo", "No pending write"],
      server: ["Status: todo · revision 1"],
      status: "Ready to save",
      detail: "The browser has a confirmed copy of the task.",
      mood: "think",
    },
    {
      label: "Send",
      browser: [
        optimistic ? "Design task API · done (tentative)" : "Design task API · todo",
        "Saving… · operation move-1",
      ],
      server: ["Status: todo · revision 1"],
      status: optimistic ? "Optimistic update" : "Waiting for confirmation",
      detail: optimistic
        ? "Show the intended move immediately, but label it as pending."
        : "Keep the confirmed status visible until the service accepts the move.",
      mood: "tap",
      message: { direction: "down", text: "POST /tasks/t-1/move · status: done · revision 1" },
    },
    {
      label: "Outcome",
      browser: [
        rejected
          ? "Design task API · todo"
          : unknown
            ? "Design task API · done (unconfirmed)"
            : "Design task API · done",
        rejected ? "Save rejected" : unknown ? "Checking outcome" : "Saved · revision 2",
      ],
      server: ["Status: " + committed],
      status: rejected ? "Rejected · Rolled back" : unknown ? "Outcome unknown" : "Save confirmed",
      detail: rejected
        ? "This fixture rejects the write before committing it. Remove the tentative change."
        : unknown
          ? "The service committed, but the response was lost. A timeout is not proof of failure."
          : "Use the authoritative representation returned by the service.",
      mood: rejected || unknown ? "worried" : "happy",
      message: {
        direction: "up",
        text: rejected
          ? "403 · Write rejected"
          : unknown
            ? "Response lost"
            : "200 · Task revision 2",
      },
    },
    {
      label: "Verify",
      browser: [
        rejected ? "Design task API · todo" : "Design task API · done",
        rejected ? "Not saved · revision 1" : "Saved · revision 2",
      ],
      server: ["Status: " + committed],
      status: rejected ? "Original state preserved" : "Confirmed state restored",
      detail: unknown
        ? "The operation-status lookup confirms move-1 committed. No duplicate write is sent."
        : "The confirmed view agrees with the server. Invalidate other affected queries as needed.",
      mood: "explain",
      message: {
        direction: "up",
        text: unknown ? "Operation lookup · move-1 committed" : "Verification · " + committed,
      },
    },
  ];
}

export type TaskDraft = { title: string; status: "todo" | "done"; revision: number };
export type TaskPatch = { id: string; changes: Partial<Pick<TaskDraft, "title" | "status">> };

export function projectTask(confirmed: TaskDraft, pending: TaskPatch[]): TaskDraft {
  return pending.reduce((task, patch) => ({ ...task, ...patch.changes }), confirmed);
}

export type RepairPolicy = "unsafe" | "safe";

export function rollbackTrace(policy: RepairPolicy): MutationFrame[] {
  const original: TaskDraft = { title: "Design task API", status: "todo", revision: 1 };
  const a: TaskPatch = { id: "A", changes: { title: "Design task API v2" } };
  const b: TaskPatch = { id: "B", changes: { status: "done" } };
  const confirmedB = { ...projectTask(original, [b]), revision: 2 };
  const both = projectTask(original, [a, b]);
  const final = policy === "unsafe" ? original : projectTask(confirmedB, []);
  const text = (task: TaskDraft) => task.title + " · " + task.status;
  return [
    {
      label: "Ready",
      browser: [text(original), "Pending: none"],
      server: [text(original), "Revision 1"],
      status: "Two edits to the same task",
      detail:
        "The fixture accepts independent field edits; it does not require one shared revision for both writes.",
      mood: "think",
    },
    {
      label: "Edit title",
      browser: [text(projectTask(original, [a])), "Pending: A (title)"],
      server: [text(original), "Revision 1"],
      status: "Edit A is pending",
      detail: "A changes the title. The original confirmed task is retained separately.",
      mood: "tap",
      message: { direction: "down", text: "A · Change title" },
    },
    {
      label: "Move task",
      browser: [text(both), "Pending: A, B"],
      server: [text(original), "Revision 1"],
      status: "Two tentative edits",
      detail: "B changes only the status. Both intentions are visible without waiting.",
      mood: "tap",
      message: { direction: "down", text: "B · Set status to done" },
    },
    {
      label: "B accepted",
      browser: [text(projectTask(confirmedB, [a])), "Pending: A (title)"],
      server: [text(confirmedB), "Revision 2"],
      status: "B saved; A still pending",
      detail:
        "The accepted B response becomes the confirmed base. The pending title remains projected.",
      mood: "wait",
      message: { direction: "up", text: "B · 200 · revision 2" },
    },
    {
      label: "A rejected",
      browser: [text(final), "Pending: none"],
      server: [text(confirmedB), "Revision 2"],
      status: policy === "unsafe" ? "Rollback erased B" : "Accepted edit B preserved",
      detail:
        policy === "unsafe"
          ? "Restoring A's old whole-task snapshot also removes the successful status change."
          : "Remove only A from the pending operations and derive the view from confirmed B.",
      mood: policy === "unsafe" ? "worried" : "happy",
      message: { direction: "up", text: "A · Title rejected" },
    },
  ];
}

type Acknowledgement = { status: string; revision: number; covered: string[] };

export function acceptAcknowledgement(
  current: Acknowledgement,
  incoming: Acknowledgement,
  policy: RepairPolicy,
): Acknowledgement {
  if (policy === "safe" && incoming.revision < current.revision) return current;
  return incoming;
}

export function acknowledgementTrace(policy: RepairPolicy): MutationFrame[] {
  const original = { status: "todo", revision: 1, covered: [] };
  const a = { status: "in-progress", revision: 2, covered: ["A"] };
  const b = { status: "done", revision: 3, covered: ["A", "B"] };
  const newest = acceptAcknowledgement(original, b, policy);
  const final = acceptAcknowledgement(newest, a, policy);
  return [
    {
      label: "Ready",
      browser: ["Status: todo · revision 1", "Pending: none"],
      server: ["Status: todo · revision 1"],
      status: "Ready for two moves",
      detail: "This fixture explicitly guarantees that the service applies A before B.",
      mood: "think",
    },
    {
      label: "Send A",
      browser: ["Status: in-progress (tentative)", "Pending: A"],
      server: ["Status: todo · revision 1"],
      status: "A sent",
      detail: "A moves the task into progress.",
      mood: "tap",
      message: { direction: "down", text: "A · Set in-progress" },
    },
    {
      label: "Send B",
      browser: ["Status: done (tentative)", "Pending: A, B"],
      server: ["Status: done · revision 3", "Applied A then B"],
      status: "Both operations committed",
      detail: "The responses have not yet reached the browser; their arrival order can differ.",
      mood: "wait",
      message: { direction: "down", text: "B · Set done" },
    },
    {
      label: "B arrives",
      browser: ["Status: " + newest.status + " · revision " + newest.revision, "Covered: A, B"],
      server: ["Status: done · revision 3"],
      status: "Newest acknowledgement applied",
      detail: "The response explicitly covers both operations. Neither should be replayed over it.",
      mood: "happy",
      message: { direction: "up", text: "B · revision 3 · covers A and B" },
    },
    {
      label: "A arrives",
      browser: [
        "Status: " + final.status + " · revision " + final.revision,
        "Covered: " + final.covered.join(", "),
      ],
      server: ["Status: done · revision 3"],
      status:
        policy === "unsafe" ? "Late response regressed the view" : "Newest revision preserved",
      detail:
        policy === "unsafe"
          ? "Arrival order is not authoritative order. The older response overwrote revision 3."
          : "Reject the older representation; keep revision 3 and the operation coverage.",
      mood: policy === "unsafe" ? "worried" : "happy",
      message: { direction: "up", text: "A · revision 2 · delayed acknowledgement" },
    },
  ];
}

export type CreatedTask = {
  key: string;
  id: string;
  operation: string;
  title: string;
};

export function mergeCreatedTask(
  rows: CreatedTask[],
  incoming: CreatedTask,
  policy: RepairPolicy,
  acknowledgement: boolean,
): CreatedTask[] {
  if (policy === "unsafe") {
    if (acknowledgement) {
      return rows.map((row) => (row.id.startsWith("temp-") ? { ...incoming, key: row.key } : row));
    }
    return [...rows, { ...incoming, key: "event-" + rows.length }];
  }

  const matching = rows.find(
    (row) => row.id === incoming.id || row.operation === incoming.operation,
  );
  if (!matching) return [...rows, incoming];
  return rows.map((row) => (row.key === matching.key ? { ...incoming, key: row.key } : row));
}

export function temporaryTaskTrace(policy: RepairPolicy): MutationFrame[] {
  const temporary = {
    key: "create-7",
    id: "temp-7",
    operation: "create-7",
    title: "Write API tests",
  };
  const saved = { ...temporary, id: "t-42" };
  const pending = [temporary];
  const event = mergeCreatedTask(pending, saved, policy, false);
  const acknowledged = mergeCreatedTask(event, saved, policy, true);
  const repeated = mergeCreatedTask(acknowledged, saved, policy, false);
  const render = (rows: CreatedTask[]) =>
    rows.map((row) => row.title + " · " + row.id + " · UI key " + row.key);
  return [
    {
      label: "Ready",
      browser: ["No new task"],
      server: ["No new task"],
      status: "Ready to create",
      detail: "Create one new task; the service chooses the permanent identifier.",
      mood: "think",
    },
    {
      label: "Create",
      browser: render(pending),
      server: ["No new task yet"],
      status: "Temporary task displayed",
      detail:
        "The temporary identifier is local. The operation identifier is stable across the request.",
      mood: "tap",
      message: { direction: "down", text: "POST /tasks · client operation create-7" },
    },
    {
      label: "Event",
      browser: render(event),
      server: ["Write API tests · t-42 · operation create-7"],
      status: event.length + " visible task row(s)",
      detail: "A creation event reaches the browser before the request acknowledgement.",
      mood: event.length > 1 ? "worried" : "happy",
      message: { direction: "up", text: "Task-created event · event-91 · t-42" },
    },
    {
      label: "Confirm",
      browser: render(acknowledged),
      server: ["Write API tests · t-42"],
      status: acknowledged.length + " visible task row(s)",
      detail: "The request acknowledgement describes the same server entity, not another creation.",
      mood: acknowledged.length > 1 ? "worried" : "happy",
      message: { direction: "up", text: "201 · t-42 · operation create-7" },
    },
    {
      label: "Repeat event",
      browser: render(repeated),
      server: ["One new task · t-42"],
      status: repeated.length === 1 ? "One stable task row" : "Duplicate task rows",
      detail:
        policy === "safe"
          ? "Upsert by operation and entity identity. The stable UI key survives the ID replacement."
          : "Appending a repeated creation event creates extra rows although the server has one task.",
      mood: policy === "safe" ? "happy" : "worried",
      message: { direction: "up", text: "Repeated event-91 · t-42" },
    },
  ];
}

export function conflictTrace(policy: RepairPolicy): MutationFrame[] {
  const initial = "Design task API · revision 1";
  const remote = "Review task API · revision 2";
  const draft = "Document task API";
  const merged = "Document and review task API · revision 3";
  return [
    {
      label: "Open",
      browser: [initial, "Ravi edits from revision 1"],
      server: [initial],
      status: "Both teammates read revision 1",
      detail: "The task title is editable by both teammates.",
      mood: "think",
    },
    {
      label: "Remote edit",
      browser: ["Draft: " + draft, "Expected revision: 1"],
      server: [remote, "Another teammate saved first"],
      status: "Ravi has an older base",
      detail: "The server is now at revision 2, while Ravi is still editing his draft.",
      mood: "wait",
    },
    {
      label: "Save",
      browser: [
        "Draft: " + draft,
        policy === "safe" ? "Not saved · draft preserved" : "Saved · revision 3",
      ],
      server: [policy === "safe" ? remote : draft + " · revision 3"],
      status: policy === "safe" ? "412 · Conflict detected" : "Remote edit overwritten",
      detail:
        policy === "safe"
          ? "The strong If-Match validator no longer matches. The server refuses the stale write."
          : "The unconditional replacement succeeds but loses the other teammate's work.",
      mood: "worried",
      message: {
        direction: "up",
        text: policy === "safe" ? "412 Precondition Failed" : "200 · Unconditional replacement",
      },
    },
    {
      label: "Review",
      browser: [
        policy === "safe" ? merged : draft + " · revision 3",
        policy === "safe" ? "Reviewed and saved with revision 2" : "Other edit was lost",
      ],
      server: [policy === "safe" ? merged : draft + " · revision 3"],
      status: policy === "safe" ? "Reviewed change saved" : "Lost update",
      detail:
        policy === "safe"
          ? "Ravi reviews both values, chooses a combined title, and explicitly saves against revision 2."
          : "An accepted write does not prove that a competing user's intention was preserved.",
      mood: policy === "safe" ? "happy" : "worried",
      ...(policy === "safe"
        ? { message: { direction: "up" as const, text: "200 · Reviewed title · revision 3" } }
        : {}),
    },
  ];
}

export type Order = { id: string; quantity: number; key: string | null };

export function acceptOrder(orders: Order[], policy: RepairPolicy, key: string, quantity: number) {
  const existing = policy === "safe" ? orders.find((order) => order.key === key) : undefined;
  if (existing) {
    return {
      orders,
      outcome: existing.quantity === quantity ? "Replayed receipt" : "409 · Key payload mismatch",
      receipt: existing.quantity === quantity ? existing.id : null,
    };
  }
  const order = {
    id: "order-" + (orders.length + 1),
    quantity,
    key: policy === "safe" ? key : null,
  };
  return { orders: [...orders, order], outcome: "Created order", receipt: order.id };
}

export function idempotencyTrace(policy: RepairPolicy): MutationFrame[] {
  const first = acceptOrder([], policy, "lunch-1", 1);
  const retry = acceptOrder(first.orders, policy, "lunch-1", 1);
  const mismatch = acceptOrder(retry.orders, policy, "lunch-1", 2);
  const next = acceptOrder(mismatch.orders, policy, "lunch-2", 1);
  const rows = (orders: Order[]) =>
    orders.map((order) => order.id + " · " + order.quantity + " meal(s)");
  return [
    {
      label: "Ready",
      browser: ["Basket: one lunch", "No receipt"],
      server: ["0 orders"],
      status: "One intended purchase",
      detail: "Asha wants one meal. The example uses fictional orders and no payment system.",
      mood: "think",
    },
    {
      label: "Send",
      browser: ["One lunch requested", "Response lost · outcome unknown"],
      server: rows(first.orders),
      status: "Order committed; receipt lost",
      detail:
        "The service has accepted the first order, but the browser did not receive the receipt.",
      mood: "worried",
      message: { direction: "up", text: "201 response lost after commit" },
    },
    {
      label: "Retry",
      browser: ["Retry same intent: lunch-1", "Receipt: " + retry.receipt],
      server: rows(retry.orders),
      status:
        retry.orders.length === 1 ? "One order; original receipt replayed" : "Duplicate order",
      detail:
        policy === "safe"
          ? "The fixture associates the scoped key and payload with its original outcome."
          : "The server treats each submission as a new operation.",
      mood: policy === "safe" ? "happy" : "worried",
      message: { direction: "up", text: retry.outcome + " · " + retry.receipt },
    },
    {
      label: "Change payload",
      browser: ["Same key lunch-1 · two meals", mismatch.outcome],
      server: rows(mismatch.orders),
      status: mismatch.outcome,
      detail:
        policy === "safe"
          ? "A different payload is not the same intention. This contract rejects the reused key."
          : "Without key enforcement, the altered request also creates an order.",
      mood: "explain",
      message: { direction: "up", text: mismatch.outcome },
    },
    {
      label: "New intent",
      browser: ["New order · lunch-2", "Receipt: " + next.receipt],
      server: rows(next.orders),
      status: next.orders.length + " total orders",
      detail:
        policy === "safe"
          ? "A genuinely new intention uses a new key. Two intended orders now exist."
          : "The previous accidental duplicates remain alongside the new order.",
      mood: policy === "safe" ? "happy" : "worried",
      message: { direction: "up", text: next.outcome + " · " + next.receipt },
    },
  ];
}

export function readYourWritesTrace(policy: RepairPolicy): MutationFrame[] {
  return [
    {
      label: "Ready",
      browser: ["Task status: todo · revision 1"],
      server: ["Primary: todo · revision 1", "Replica: todo · revision 1"],
      status: "Copies agree",
      detail: "The primary accepts writes; a read replica receives changes asynchronously.",
      mood: "think",
    },
    {
      label: "Save",
      browser: ["Task status: done · revision 2", "Confirmed write revision: 2"],
      server: ["Primary: done · revision 2", "Replica: todo · revision 1"],
      status: "Write confirmed",
      detail: "The primary has committed the move. The replica has not yet caught up.",
      mood: "happy",
      message: { direction: "up", text: "Primary · 200 · revision 2" },
    },
    {
      label: "Read replica",
      browser: [
        policy === "safe" ? "Task status: done · revision 2" : "Task status: todo · revision 1",
        policy === "safe" ? "Replica result too old; checking" : "Older read applied",
      ],
      server: ["Primary: done · revision 2", "Replica: todo · revision 1"],
      status: policy === "safe" ? "Confirmed write retained" : "Read-your-writes violated",
      detail:
        policy === "safe"
          ? "The known revision floor rejects the older result. An authoritative read or catch-up is still needed."
          : "A successful read can still be older than a previously confirmed write.",
      mood: policy === "safe" ? "wait" : "worried",
      message: { direction: "up", text: "Replica · 200 · revision 1" },
    },
    {
      label: "Catch up",
      browser: ["Task status: done · revision 2", "Confirmed view"],
      server: ["Primary: done · revision 2", "Replica: done · revision 2"],
      status: "Copies converged",
      detail: "A later read obtains revision 2. The fixture has no intervening writes.",
      mood: "happy",
      message: { direction: "up", text: "Replica · 200 · revision 2" },
    },
  ];
}
