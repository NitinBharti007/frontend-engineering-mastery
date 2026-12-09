"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Database, Monitor } from "lucide-react";
import {
  compareIntegration,
  comparePayloads,
  handleTaskRequest,
  initialTasks,
  parseTask,
  type LabResponse,
  type PayloadMode,
  type Role,
} from "@/lib/api-design-lab";
import { StoryBeat, StoryProgress } from "./learning-story";
import { LessonSelect } from "./lesson-select";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";

function Payload({ value }: { value: unknown }) {
  return (
    <code className="block whitespace-pre-wrap break-all">{JSON.stringify(value, null, 2)}</code>
  );
}

export function ApiExchangeLab() {
  const [step, setStep] = useState(0);
  const [missing, setMissing] = useState(false);
  const path = missing ? "/tasks/t-99" : "/tasks/t-1";
  const response = handleTaskRequest(initialTasks(), {
    method: "GET",
    path,
    body: "",
    role: "editor",
  });
  const labels = ["Choose task", "Send request", "Resolve task", "Return response", "Render"];
  const explanations = [
    "Ravi selects a task. No request has left the browser yet.",
    "The browser asks the server for this task identifier.",
    "The server checks the session and looks up the requested task.",
    missing
      ? "No task exists at this address. The server returns 404."
      : "The server returns a task and a 200 status.",
    missing
      ? "Show an understandable missing-task message, not a broken card."
      : "Validate the response and render the task title.",
  ];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="API exchange lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Follow a task request</span>
        <strong>Help Ravi open the right task</strong>
        <p>
          Choose an existing or missing task. Predict the response, then step through the exchange.
        </p>
      </div>
      <div className="story-choice-grid" role="group" aria-label="Requested task">
        <button
          type="button"
          className={secondary}
          aria-pressed={!missing}
          onClick={() => {
            setMissing(false);
            setStep(0);
          }}
        >
          Existing task
        </button>
        <button
          type="button"
          className={secondary}
          aria-pressed={missing}
          onClick={() => {
            setMissing(true);
            setStep(0);
          }}
        >
          Missing task
        </button>
      </div>
      <StoryProgress current={step} labels={labels} />
      <StoryBeat
        person="ravi"
        pose={step === 4 ? (missing ? "worried" : "happy") : step === 1 ? "tap" : "think"}
        quote={explanations[step]}
      />
      <div className="web-flow-detail" role="status">
        <div className="architecture-provider-node">
          <Monitor size={22} aria-hidden="true" />
          <strong>Browser · Task details</strong>
          <p>
            {step === 4
              ? missing
                ? "Task not found"
                : "Design task API"
              : "Waiting for task data"}
          </p>
        </div>
        {step === 1 && (
          <div className="architecture-provider-arrow">
            <ArrowDown size={20} aria-hidden="true" />
            <span>GET {path}</span>
          </div>
        )}
        {step === 3 && (
          <div className="architecture-provider-arrow">
            <ArrowUp size={20} aria-hidden="true" />
            <span>HTTP {response.status} · Server to browser</span>
          </div>
        )}
        <div className="architecture-provider-node">
          <Database size={22} aria-hidden="true" />
          <strong>Task service</strong>
          <p>
            {step < 2 ? "Awaiting request" : missing ? "No matching identifier" : "Found task t-1"}
          </p>
          {step >= 3 && <Payload value={response.body} />}
        </div>
        <div className="story-insight">
          <strong>
            Step {step + 1}: {labels[step]}
          </strong>
          <p>{explanations[step]}</p>
        </div>
      </div>
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          Previous step
        </button>
        <button
          type="button"
          className={primary}
          disabled={step === 4}
          onClick={() => setStep(step + 1)}
        >
          Next step
        </button>
        <button type="button" className={secondary} onClick={() => setStep(0)}>
          Reset
        </button>
      </div>
      <p>Local simulation. Each step represents a logical boundary, not measured network timing.</p>
    </section>
  );
}

export function ApiWorkspaceLab() {
  const [tasks, setTasks] = useState(initialTasks);
  const [role, setRole] = useState<Role>("editor");
  const [operation, setOperation] = useState("GET /tasks");
  const [body, setBody] = useState('{"status":"done","expectedRevision":1}');
  const [response, setResponse] = useState<LabResponse>();
  const [method, path] = operation.split(" ");

  function send() {
    const next = handleTaskRequest(tasks, { method, path, body, role });
    setTasks(next.tasks);
    setResponse(next);
  }

  function reset() {
    setTasks(initialTasks());
    setRole("editor");
    setOperation("GET /tasks");
    setBody('{"status":"done","expectedRevision":1}');
    setResponse(undefined);
  }

  return (
    <section
      className="core-panel mdx-interaction web-lab api-workspace-lab"
      aria-label="TaskSpace API workshop"
    >
      <div className="story-mission">
        <span className="eyebrow">TaskSpace · Checkpoint 1</span>
        <strong>Make a task move through an explicit API contract</strong>
        <p>
          Read the board, switch to the move operation, and send the default body. Try it twice,
          then update the expected revision. Try the viewer role and malformed JSON.
        </p>
      </div>
      <StoryBeat
        person="ravi"
        pose={!response ? "think" : response.status === 200 ? "happy" : "worried"}
        quote="The task changes only after the simulated service accepts my request."
      />
      <div className="web-flow-detail api-workspace-flow">
        <div className="architecture-provider-node">
          <strong>Request composer</strong>
          <div className="api-request-fields">
            <LessonSelect
              label="Operation"
              value={operation}
              onValueChange={(value) => {
                setOperation(value);
                setResponse(undefined);
              }}
              options={[
                "GET /tasks",
                "GET /tasks/t-1",
                "GET /tasks/t-99",
                "POST /tasks/t-1/move",
                "DELETE /tasks/t-1",
              ].map((value) => ({ value, label: value }))}
            />
            <LessonSelect
              label="Simulated identity"
              value={role}
              onValueChange={(value) => {
                setRole(value as Role);
                setResponse(undefined);
              }}
              options={[
                { value: "editor", label: "Editor" },
                { value: "viewer", label: "Viewer" },
                { value: "guest", label: "Signed-out visitor" },
              ]}
            />
          </div>
          {method === "POST" && (
            <label className="lesson-field">
              <span>JSON request body</span>
              <textarea
                className="lesson-textarea"
                rows={4}
                value={body}
                onChange={(event) => {
                  setBody(event.target.value);
                  setResponse(undefined);
                }}
              />
            </label>
          )}
          <div className="story-action-row">
            <button type="button" className={primary} onClick={send}>
              Send request
            </button>
            <button type="button" className={secondary} onClick={reset}>
              Reset workshop
            </button>
          </div>
        </div>
        <div className="architecture-provider-node" role="status">
          <strong>{response ? "HTTP " + response.status : "No response yet"}</strong>
          {response && (
            <>
              <Payload value={response.body} />
              <p>
                {response.status === 200
                  ? method === "POST"
                    ? "Move accepted. The board now contains the new revision."
                    : "Read accepted. No task was changed."
                  : response.status === 409
                    ? "Read the latest task revision before deciding whether to retry."
                    : response.status === 403
                      ? "The signed-in role cannot move tasks. Changing JSON will not grant permission."
                      : response.status === 401
                        ? "Sign in before trying again."
                        : response.status === 400
                          ? "Correct the request body before retrying."
                          : response.status === 405
                            ? "Choose a supported HTTP method for this resource."
                            : "Check the task identifier before retrying."}
              </p>
            </>
          )}
        </div>
        <div className="story-insight">
          <strong>Authoritative simulated board</strong>
          <div className="grid min-w-0 gap-2 sm:grid-cols-3">
            {(["todo", "in-progress", "done"] as const).map((status) => (
              <div key={status} className="architecture-impact-node min-w-0">
                <strong>{status}</strong>
                {tasks
                  .filter((task) => task.status === status)
                  .map((task) => (
                    <div key={task.id}>
                      <p>{task.title}</p>
                      <span className="core-small">Revision {task.revision}</span>
                    </div>
                  ))}
              </div>
            ))}
          </div>
          <p>
            Only an accepted move changes the board. A revision conflict requires a fresh read and a
            new decision.
          </p>
        </div>
      </div>
      <p>
        Nothing leaves this page. The identity selector models server-side decisions; a real service
        must derive identity from trusted credentials, not a browser field.
      </p>
    </section>
  );
}

export function ApiPayloadLab() {
  const [mode, setMode] = useState<PayloadMode>("fit");
  const [sent, setSent] = useState(false);
  const result = comparePayloads(mode);
  const options = [
    ["over", "Too much data"],
    ["under", "Too little data"],
    ["fit", "Screen-shaped data"],
  ] as const;

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="API payload lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Deliver the right catalogue data</span>
        <strong>Asha needs only the name and price of a keyboard</strong>
        <p>
          Choose a contract and request its data. Predict whether another request will be needed.
        </p>
      </div>
      <div className="story-choice-grid" role="group" aria-label="Response shape">
        {options.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={secondary}
            aria-pressed={mode === value}
            onClick={() => {
              setMode(value);
              setSent(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <StoryBeat
        person="asha"
        pose={sent ? "happy" : "wait"}
        quote={sent ? "Keyboard · Rs. 1,299" : "I want the price, not every product detail."}
      />
      <button type="button" className={primary} onClick={() => setSent(true)}>
        Load product card
      </button>
      <div className="web-flow-detail" role="status">
        {sent ? (
          <>
            <strong>
              {result.requests} response(s) · {result.bytes} body bytes
            </strong>
            {result.payloads.map((payload, index) => (
              <div className="architecture-provider-node" key={index}>
                <strong>Response {index + 1}</strong>
                <code className="block whitespace-pre-wrap break-all">{payload}</code>
              </div>
            ))}
            <div className="story-insight">
              <strong>Keyboard · Rs. {result.row.priceInPaise / 100}</strong>
              <p>
                Screen-shaped baseline: {comparePayloads("fit").bytes} body bytes in one response.
                {mode === "over"
                  ? " Extra body bytes: " + (result.bytes - comparePayloads("fit").bytes) + "."
                  : mode === "under"
                    ? " Extra request: 1, even though the total body size is small."
                    : " No extra request or unused product details."}
              </p>
              <p>
                {mode === "over"
                  ? "Unused details traveled with the response."
                  : mode === "under"
                    ? "A second request was necessary to obtain the price."
                    : "One response provides the fields this card needs."}
              </p>
            </div>
          </>
        ) : (
          <p>Awaiting request. The product card is not ready.</p>
        )}
      </div>
      <button
        type="button"
        className={secondary}
        onClick={() => {
          setMode("fit");
          setSent(false);
        }}
      >
        Reset
      </button>
      <p>
        Byte counts use UTF-8 encoded JSON bodies. Headers, compression and transport overhead are
        excluded.
      </p>
    </section>
  );
}

export function ApiIntegrationLab() {
  const [bff, setBff] = useState(false);
  const [failure, setFailure] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const result = compareIntegration(bff, failure);
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="API integration lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Assemble a workspace board</span>
        <strong>Compare browser orchestration with a Backend for Frontend</strong>
        <p>
          Load the board through each design. Turn the member service off and predict what still
          works.
        </p>
      </div>
      <div className="story-choice-grid" role="group" aria-label="Integration architecture">
        <button
          type="button"
          className={secondary}
          aria-pressed={!bff}
          onClick={() => {
            setBff(false);
            setLoaded(false);
          }}
        >
          Direct services
        </button>
        <button
          type="button"
          className={secondary}
          aria-pressed={bff}
          onClick={() => {
            setBff(true);
            setLoaded(false);
          }}
        >
          Backend for Frontend
        </button>
      </div>
      <button
        type="button"
        className={secondary}
        aria-pressed={failure}
        onClick={() => {
          setFailure(!failure);
          setLoaded(false);
        }}
      >
        Member service: {failure ? "unavailable" : "available"}
      </button>
      <StoryBeat
        person="ravi"
        pose={loaded ? (failure ? "worried" : "happy") : "think"}
        quote={
          loaded && failure
            ? "Tasks are available; member names need recovery."
            : "I need tasks and members to build the board."
        }
      />
      <div className="web-flow-detail" role="status">
        {loaded ? (
          <>
            <div className="architecture-provider-node">
              <strong>Browser · {result.browser.length} request(s)</strong>
              {result.browser.map((entry) => (
                <p key={entry.path}>
                  {entry.path} · {entry.status}
                </p>
              ))}
            </div>
            {bff && (
              <div className="architecture-provider-node">
                <strong>Backend for Frontend · aggregate responses</strong>
                <Payload value={result.browser[0].body} />
              </div>
            )}
            <div className="architecture-provider-node">
              <strong>Upstream services · {result.upstream.length} operations</strong>
              {result.upstream.map((entry) => (
                <p key={entry.path}>
                  {entry.path} · {entry.status}
                </p>
              ))}
            </div>
            <div className="story-insight">
              <strong>Board preview</strong>
              <p>
                {result.board.tasks.length} tasks ·{" "}
                {result.partial ? "Member data unavailable" : "Ravi"}
              </p>
              <p>
                {bff
                  ? "One browser request does not remove the two upstream operations."
                  : "The browser coordinates the two independent results."}
              </p>
              <p>
                {result.partial
                  ? "Keep the task list visible and show a recovery action for missing member data."
                  : "Both services returned data; the task list and member names can be displayed."}
              </p>
            </div>
          </>
        ) : (
          <p>Choose an architecture, then load the board.</p>
        )}
      </div>
      <div className="story-action-row">
        <button type="button" className={primary} onClick={() => setLoaded(true)}>
          Load board
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            setBff(false);
            setFailure(false);
            setLoaded(false);
          }}
        >
          Reset
        </button>
      </div>
      <p>
        This fixture deliberately permits partial success. If member data is required for
        authorization, fail closed instead.
      </p>
    </section>
  );
}

const contractSamples = [
  {
    label: "Valid task",
    value: { id: "t-1", title: "Design task API", status: "todo", revision: 1 },
  },
  {
    label: "Wrong revision type",
    value: { id: "t-1", title: "Design task API", status: "todo", revision: "1" },
  },
  { label: "Missing title", value: { id: "t-1", status: "todo", revision: 1 } },
  {
    label: "Additional field",
    value: { id: "t-1", title: "Design task API", status: "todo", revision: 1, color: "blue" },
  },
];

export function ApiContractLab() {
  const [selected, setSelected] = useState(0);
  const [checked, setChecked] = useState(false);
  let task: ReturnType<typeof parseTask> | undefined;
  let error = "";
  if (checked) {
    try {
      task = parseTask(contractSamples[selected].value);
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Invalid task";
    }
  }
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="API contract lab">
      <div className="story-mission">
        <span className="eyebrow">Mission · Keep the task card reliable</span>
        <strong>Will this API response break the interface?</strong>
        <p>Choose a response, predict the outcome, and run the runtime validator.</p>
      </div>
      <div className="story-choice-grid" role="group" aria-label="Task response">
        {contractSamples.map((sample, index) => (
          <button
            key={sample.label}
            type="button"
            className={secondary}
            aria-pressed={selected === index}
            onClick={() => {
              setSelected(index);
              setChecked(false);
            }}
          >
            {sample.label}
          </button>
        ))}
      </div>
      <div className="architecture-provider-node">
        <strong>Response from service</strong>
        <Payload value={contractSamples[selected].value} />
      </div>
      <StoryBeat
        person="ravi"
        pose={!checked ? "think" : task ? "happy" : "worried"}
        quote="I validate external data before rendering it."
      />
      <div className="story-insight" role="status">
        <strong>{!checked ? "Awaiting validation" : task ? "Accepted" : "Rejected"}</strong>
        {task && (
          <p>
            Task card: {task.title} · Revision {task.revision}
          </p>
        )}
        {error && <p>{error}</p>}
        {checked && (
          <p>
            {selected === 1
              ? 'The revision must be a number, not the string "1". Do not render an invalid card.'
              : selected === 2
                ? "A required title is missing. Ask for valid data instead of rendering a blank card."
                : selected === 3
                  ? "The parser keeps the required fields and ignores the additional color field."
                  : "Every required field has the expected type and value."}
          </p>
        )}
      </div>
      <div className="story-action-row">
        <button type="button" className={primary} onClick={() => setChecked(true)}>
          Validate task
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            setSelected(0);
            setChecked(false);
          }}
        >
          Reset
        </button>
      </div>
      <p>
        An additive field can be ignored by this parser. Missing required data or changed types
        cannot.
      </p>
    </section>
  );
}
