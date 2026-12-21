"use client";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { StoryBeat } from "./learning-story";
import {
  acceptResponse,
  estimateRequests,
  nextIndex,
  searchState,
  suggest,
  TASKS,
} from "@/lib/autocomplete-lab";
const action = "fem-action core-smallbtn";
function Workshop({
  name,
  title,
  guide,
  children,
}: {
  name: string;
  title: string;
  guide: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={name}>
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Search case study</span>
        <strong>{title}</strong>
        <p>{guide}</p>
      </div>
      <StoryBeat
        person="asha"
        pose="think"
        quote="I want to find my task quickly, even on a slow connection."
      />
      {children}
      <p>Local, deterministic teaching simulation: no real API requests, tracking or user data.</p>
    </section>
  );
}
function Outcome({ children }: { children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      {children}
    </div>
  );
}
export function AutocompleteKeyboardLab() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [chosen, setChosen] = useState("");
  const results = suggest(query);
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => nextIndex(index, event.key === "ArrowDown" ? 1 : -1, results.length));
    } else if (event.key === "Enter" && active >= 0 && results[active]) {
      event.preventDefault();
      setChosen(results[active].label);
      setQuery(results[active].label);
      setActive(-1);
    } else if (event.key === "Escape") {
      setActive(-1);
    }
  }
  return (
    <Workshop
      name="Autocomplete keyboard lab"
      title="Search tasks with keyboard and mouse"
      guide="Type 'design' or 'dashboard'. Use ArrowDown, ArrowUp, Enter and Escape; try clicking a result too."
    >
      <label htmlFor="task-autocomplete-input">Search TaskSpace tasks</label>
      <input
        id="task-autocomplete-input"
        className="fem-input"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={results.length > 0 && active >= -1}
        aria-controls="task-autocomplete-results"
        aria-activedescendant={active >= 0 ? "task-option-" + results[active]?.id : undefined}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(-1);
          setChosen("");
        }}
        onKeyDown={onKeyDown}
        placeholder="Search for a task..."
        autoComplete="off"
      />
      {results.length > 0 && (
        <ul id="task-autocomplete-results" role="listbox" aria-label="Task suggestions">
          {results.map((item, index) => (
            <li
              key={item.id}
              id={"task-option-" + item.id}
              role="option"
              aria-selected={index === active}
            >
              <button
                type="button"
                className={action}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setChosen(item.label);
                  setQuery(item.label);
                  setActive(-1);
                }}
              >
                {item.label} · {item.category}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Outcome>
        {chosen
          ? "Selected: " + chosen
          : results.length
            ? results.length + " suggestions. Use arrow keys to choose."
            : query
              ? "No matching tasks."
              : "Start typing to see suggestions."}
      </Outcome>
      <p>
        Why: keyboard users need a visible list, focus that stays in the input and an announced
        active option. Production comboboxes must also handle blur, IME composition and robust
        open/close semantics.
      </p>
    </Workshop>
  );
}
export function DebounceBudgetLab() {
  const [keys, setKeys] = useState(10);
  const [pauses, setPauses] = useState(2);
  const requests = estimateRequests(keys, pauses);
  return (
    <Workshop
      name="Debounce request lab"
      title="Reduce requests without making search sluggish"
      guide="Simulate typing and pauses. Debouncing sends fewer requests when a user types quickly."
    >
      <div className="story-choice-grid" role="group" aria-label="Typing patterns">
        <button
          className={action}
          onClick={() => {
            setKeys(10);
            setPauses(2);
          }}
        >
          Fast typing
        </button>
        <button
          className={action}
          onClick={() => {
            setKeys(10);
            setPauses(8);
          }}
        >
          Slow typing
        </button>
      </div>
      <Outcome>
        Without debounce: {requests.withoutDebounce} requests. With debounce:{" "}
        {requests.withDebounce} requests. Saved: {requests.withoutDebounce - requests.withDebounce}.
      </Outcome>
      <p>
        Why: a 200–300ms debounce often balances responsiveness and load, but the best delay depends
        on latency and user behavior. Cancellation and request IDs are still needed for stale
        responses.
      </p>
    </Workshop>
  );
}
export function SearchRaceLabCase() {
  const [latest, setLatest] = useState(2);
  const [response, setResponse] = useState(1);
  return (
    <Workshop
      name="Search race lab"
      title="An old response arrives last"
      guide="Two searches are in flight: request 1 for 'des' and request 2 for 'design'. Decide which response may update the UI."
    >
      <div className="story-choice-grid" role="group" aria-label="Response arrival">
        <button
          className={action}
          onClick={() => {
            setLatest(2);
            setResponse(1);
          }}
        >
          Old response arrives
        </button>
        <button
          className={action}
          onClick={() => {
            setLatest(2);
            setResponse(2);
          }}
        >
          Latest response arrives
        </button>
      </div>
      <Outcome>
        Response #{response}:{" "}
        {acceptResponse(response, latest)
          ? "ACCEPT and render suggestions"
          : "IGNORE stale results"}
        .
      </Outcome>
      <p>
        Why: AbortController can cancel obsolete fetches, while response identity guards prevent an
        already-completed stale response from overwriting newer results.
      </p>
    </Workshop>
  );
}
export function SearchStatesLab() {
  const [mode, setMode] = useState<"idle" | "loading" | "results" | "empty" | "error">("idle");
  const query = mode === "idle" ? "" : mode === "empty" ? "unfindable" : "design";
  const results = mode === "results" ? suggest(query, TASKS) : [];
  const state = searchState({
    query,
    loading: mode === "loading",
    error: mode === "error",
    results,
  });
  return (
    <Workshop
      name="Search states lab"
      title="Design every result state"
      guide="Explore idle, loading, results, empty and error. A usable search experience needs all five."
    >
      <div className="story-choice-grid" role="group" aria-label="Search states">
        {(["idle", "loading", "results", "empty", "error"] as const).map((name) => (
          <button
            className={action}
            key={name}
            aria-pressed={mode === name}
            onClick={() => setMode(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <Outcome>
        State: {state}.{" "}
        {state === "idle"
          ? "Type to begin."
          : state === "loading"
            ? "Searching tasks..."
            : state === "results"
              ? results.map((item) => item.label).join(", ")
              : state === "empty"
                ? "No matches. Try another term."
                : "Search failed. Retry is available in a real app."}
      </Outcome>
      <p>
        Why: never confuse &apos;no matches&apos; with &apos;network failed&apos;. Show a helpful
        next action, avoid jumping layouts and keep status announcements accessible.
      </p>
    </Workshop>
  );
}
