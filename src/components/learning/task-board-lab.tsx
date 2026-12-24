"use client";

import { useState } from "react";

type Column = "todo" | "doing" | "done";
type Task = { id: string; title: string; column: Column; version: number };

const initial: Task[] = [
  { id: "t1", title: "Design search", column: "todo", version: 1 },
  { id: "t2", title: "Review API", column: "doing", version: 2 },
  { id: "t3", title: "Write tests", column: "done", version: 1 },
];
const columns: { id: Column; label: string }[] = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Done" },
];

export function TaskBoardLab() {
  const [tasks, setTasks] = useState(initial);
  const [pending, setPending] = useState<null | { id: string; previous: Task[] }>(null);
  const [message, setMessage] = useState("Move a task to preview an optimistic update.");
  const [conflict, setConflict] = useState(false);

  function move(id: string, column: Column) {
    if (pending) return;
    const current = tasks.find((task) => task.id === id);
    if (!current || current.column === column) return;
    setPending({ id, previous: tasks });
    setTasks(tasks.map((task) => (task.id === id ? { ...task, column } : task)));
    setMessage("Optimistic preview: the card moved locally. The server has not confirmed it.");
  }

  function settle(accepted: boolean) {
    if (!pending) return;
    if (accepted && !conflict) {
      setTasks((current) =>
        current.map((task) =>
          task.id === pending.id ? { ...task, version: task.version + 1 } : task,
        ),
      );
      setMessage("Server accepted the move. The task version increased.");
    } else {
      setTasks(pending.previous);
      setMessage(
        conflict
          ? "Version conflict (409): server has a newer task. The local move was rolled back; refetch before retrying."
          : "Request failed: the optimistic move was rolled back.",
      );
    }
    setPending(null);
  }

  return (
    <section aria-label="Collaborative task board lab" className="core-panel mdx-interaction">
      <h3>Interactive lab: optimistic task moves</h3>
      <p>
        Choose a destination for any task. Then simulate a server confirmation or failure. The
        visible card moves immediately, but only a confirmed response commits the new version.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {columns.map((column) => (
          <div key={column.id} className="rounded-lg border p-3">
            <h4>{column.label}</h4>
            <ul className="grid gap-3">
              {tasks
                .filter((task) => task.column === column.id)
                .map((task) => (
                  <li key={task.id} className="rounded-md border p-3">
                    <strong>{task.title}</strong>
                    <p>Version {task.version}</p>
                    <label>
                      Move to
                      <select
                        aria-label={`Move ${task.title}`}
                        value={task.column}
                        disabled={!!pending}
                        onChange={(event) => move(task.id, event.target.value as Column)}
                      >
                        {columns.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <label className="flex flex-wrap items-center gap-2">
        <input
          type="checkbox"
          checked={conflict}
          onChange={(event) => setConflict(event.target.checked)}
        />
        Simulate another editor changing the task first (version conflict)
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="fem-action fem-action-primary"
          disabled={!pending}
          onClick={() => settle(true)}
        >
          Confirm server response
        </button>
        <button
          type="button"
          className="fem-action"
          disabled={!pending}
          onClick={() => settle(false)}
        >
          Simulate network failure
        </button>
        <button
          type="button"
          className="fem-action"
          onClick={() => {
            setTasks(initial);
            setPending(null);
            setConflict(false);
            setMessage("Board reset.");
          }}
        >
          Reset board
        </button>
      </div>
      <p role="status">{message}</p>
      <p>
        This is a local simulation, not real collaboration. A production board needs server
        authorization, persistent writes, and realtime reconciliation.
      </p>
    </section>
  );
}
