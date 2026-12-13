"use client";

import { useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import {
  actionContract,
  boardItems,
  compareContract,
  containerThreshold,
  contrastRatio,
  createForm,
  formReducer,
  moveItem,
  releasedContract,
  semanticTokens,
  spacingTokens,
  validateDraft,
  type ActionState,
  type Brand,
  type ComponentContract,
  type Density,
  type Field,
  type FormAction,
  type Intent,
  type Theme,
} from "@/lib/ui-architecture-lab";
import { StoryBeat } from "./learning-story";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";
function Workshop({
  label,
  title,
  instructions,
  children,
}: {
  label: string;
  title: string;
  instructions: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={label}>
      <div className="story-mission">
        <span className="eyebrow">UI architecture · Guided experiment</span>
        <strong>{title}</strong>
        <p>{instructions}</p>
      </div>
      {children}
    </section>
  );
}
function Choices<T extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="story-choice-grid" role="group" aria-label={label}>
      {choices.map(([id, text]) => (
        <button
          key={id}
          type="button"
          className={secondary}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
function Reset({ onReset }: { onReset: () => void }) {
  return (
    <div className="story-action-row">
      <button type="button" className={secondary} onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
function Result({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      <strong>{title}</strong>
      {children}
    </div>
  );
}
function Preview({
  brand = "teal",
  theme = "light",
  density = "compact",
  children,
}: {
  brand?: Brand;
  theme?: Theme;
  density?: Density;
  children: ReactNode;
}) {
  const colors = semanticTokens(brand, theme);
  const spacing = spacingTokens(density);
  const style = {
    "--ds-surface": colors.surface,
    "--ds-text": colors.text,
    "--ds-muted": colors.muted,
    "--ds-border": colors.border,
    "--ds-primary": colors.primary,
    "--ds-on-primary": colors.onPrimary,
    "--ds-danger": colors.danger,
    "--ds-subtle": colors.subtle,
    "--ds-focus": colors.focus,
    "--ds-gap": spacing.gap + "px",
    "--ds-padding": spacing.padding + "px",
    "--ds-radius": spacing.radius + "px",
    colorScheme: theme,
  } as CSSProperties;
  return (
    <div className="ds-workshop-preview" data-theme={theme} data-brand={brand} style={style}>
      {children}
    </div>
  );
}
function TaskAction({
  intent = "primary",
  state = "ready",
  children,
  onPress,
}: {
  intent?: Intent;
  state?: ActionState;
  children: string;
  onPress: () => void;
}) {
  const contract = actionContract(intent, state, children);
  return (
    <button
      type="button"
      className="ds-task-action"
      data-intent={contract.intent}
      disabled={contract.disabled}
      aria-busy={contract.busy}
      onClick={onPress}
    >
      {contract.label}
    </button>
  );
}
function TaskCard({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <div className="ds-task-card">
      <strong>{title}</strong>
      <p>{description}</p>
      <div className="ds-task-actions">{actions}</div>
    </div>
  );
}

export function ComponentContractLab() {
  const [intent, setIntent] = useState<Intent>("primary");
  const [state, setState] = useState<ActionState>("ready");
  const [count, setCount] = useState(0);
  const [slot, setSlot] = useState<"one" | "two">("one");
  const act = () => setCount((value) => value + 1);
  return (
    <Workshop
      label="Component contract lab"
      title="Compose a reusable task card without copying its button implementation"
      instructions="Change the button's semantic intent, state and action slot. Press the sample action when enabled. Its public callback remains the same even when its presentation changes. This is a local interaction; no task is saved or deleted."
    >
      <Choices
        label="Action intent"
        choices={[
          ["primary", "Primary"],
          ["secondary", "Secondary"],
          ["danger", "Danger"],
        ]}
        value={intent}
        onChange={setIntent}
      />
      <Choices
        label="Action state"
        choices={[
          ["ready", "Ready"],
          ["pending", "Pending"],
          ["disabled", "Disabled"],
        ]}
        value={state}
        onChange={setState}
      />
      <Choices
        label="Composition"
        choices={[
          ["one", "One action"],
          ["two", "Two actions"],
        ]}
        value={slot}
        onChange={setSlot}
      />
      <StoryBeat
        person="ravi"
        pose={state === "pending" ? "wait" : "explain"}
        quote="The card owns its layout. Its caller supplies the actions. A button owns its semantics and state."
      />
      <Preview>
        <TaskCard
          title="Prepare release"
          description="A reusable card shell with an action slot."
          actions={
            <>
              <TaskAction intent={intent} state={state} onPress={act}>
                {intent === "danger" ? "Delete task (demo)" : "Save task (demo)"}
              </TaskAction>
              {slot === "two" && (
                <TaskAction intent="secondary" onPress={act}>
                  Open details (demo)
                </TaskAction>
              )}
            </>
          }
        />
        <TaskCard
          title="Review design"
          description="The same card and action implementation, different content."
          actions={
            <TaskAction intent="secondary" onPress={act}>
              View task (demo)
            </TaskAction>
          }
        />
      </Preview>
      <Result title={"Callback calls: " + count}>
        <p>
          Intent: {intent} · State: {state} · Card action slot:{" "}
          {slot === "one" ? "one action" : "two actions"}. A disabled or pending primary sample
          cannot invoke its callback.
          {state === "ready"
            ? " The ready action accepts activation."
            : " The current action blocks activation."}
        </p>
      </Result>
      <Reset
        onReset={() => {
          setIntent("primary");
          setState("ready");
          setCount(0);
          setSlot("one");
        }}
      />
    </Workshop>
  );
}

export function InputOwnershipLab() {
  const [controlled, setControlled] = useState("Prepare release");
  const [uncontrolledSnapshot, setUncontrolledSnapshot] = useState("Prepare release");
  const [submitted, setSubmitted] = useState("Nothing read yet");
  const uncontrolled = useRef<HTMLInputElement>(null);
  const first = useId();
  const second = useId();
  return (
    <Workshop
      label="Input ownership lab"
      title="Compare React-owned input state with browser-owned input state"
      instructions="Type in both fields. The controlled field mirrors its React state; the uncontrolled field is initialized once and read from the element only when you choose Read values. Use Parent update and observe which displayed value changes."
    >
      <StoryBeat
        person="asha"
        pose="think"
        quote="Which component owns my current text, and how can another component read it?"
      />
      <div className="architecture-provider-node">
        <label className="ds-field" htmlFor={first}>
          Controlled title
          <input
            id={first}
            value={controlled}
            onChange={(event) => setControlled(event.target.value)}
          />
        </label>
        <p>
          React state: <strong>{controlled || "(empty)"}</strong>
        </p>
        <label className="ds-field" htmlFor={second}>
          Uncontrolled title
          <input id={second} defaultValue="Prepare release" ref={uncontrolled} />
        </label>
        <p>
          Last explicit browser read: <strong>{uncontrolledSnapshot || "(empty)"}</strong>
        </p>
      </div>
      <Result title={submitted}>
        <p>
          React currently stores {controlled || "(empty)"}; the last browser read was{" "}
          {uncontrolledSnapshot || "(empty)"}. Changing a default after mount is not a controlled
          value update. Both approaches can submit a value; choose an ownership model deliberately.
        </p>
      </Result>
      <div className="story-action-row">
        <button
          type="button"
          className={primary}
          onClick={() => {
            const value = uncontrolled.current?.value ?? "";
            setUncontrolledSnapshot(value);
            setSubmitted("Read: " + (controlled || "(empty)") + " / " + (value || "(empty)"));
          }}
        >
          Read values
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => setControlled("Updated by parent")}
        >
          Parent update
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            setControlled("Prepare release");
            if (uncontrolled.current) uncontrolled.current.value = "Prepare release";
            setUncontrolledSnapshot("Prepare release");
            setSubmitted("Nothing read yet");
          }}
        >
          Reset
        </button>
      </div>
    </Workshop>
  );
}

function useDisclosure() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return { open, id, toggle: () => setOpen((value) => !value), close: () => setOpen(false) };
}
export function HeadlessDisclosureLab() {
  const first = useDisclosure();
  const second = useDisclosure();
  return (
    <Workshop
      label="Headless disclosure lab"
      title="Reuse disclosure behavior with two different visual presentations"
      instructions="Activate either native button with pointer, Enter or Space. Each instance owns its own open state and supplies a unique panel identifier. The behavior is shared; the styles and content differ."
    >
      <StoryBeat
        person="ravi"
        pose="explain"
        quote="Share the behavior contract, not a fixed visual layout. A native button already understands keyboard activation."
      />
      <Preview>
        <div className="ds-task-card">
          <button
            type="button"
            className="ds-task-action"
            data-intent="secondary"
            aria-expanded={first.open}
            aria-controls={first.id}
            onClick={first.toggle}
          >
            Task details <span aria-hidden="true">{first.open ? "−" : "+"}</span>
          </button>
          <div id={first.id} hidden={!first.open}>
            <p>Owner: Asha · Status: open</p>
            <p>Review the component contract before release.</p>
          </div>
        </div>
        <div className="ds-task-card">
          <button
            type="button"
            className="ds-task-action"
            data-intent="primary"
            aria-expanded={second.open}
            aria-controls={second.id}
            onClick={second.toggle}
          >
            Filter help <span aria-hidden="true">{second.open ? "−" : "+"}</span>
          </button>
          <div id={second.id} hidden={!second.open}>
            <p>Choose Open tasks to hide completed tasks.</p>
          </div>
        </div>
      </Preview>
      <Result
        title={
          "Task details: " +
          (first.open ? "open" : "closed") +
          " · Filter help: " +
          (second.open ? "open" : "closed")
        }
      >
        <p>
          {Number(first.open) + Number(second.open)} of 2 panels are open. The controlled panel
          exists for the relationship, but its hidden content is not presented or focusable. The
          button stays mounted when toggled.
        </p>
      </Result>
      <Reset
        onReset={() => {
          first.close();
          second.close();
        }}
      />
    </Workshop>
  );
}

export function DesignTokenLab() {
  const [brand, setBrand] = useState<Brand>("teal");
  const [theme, setTheme] = useState<Theme>("light");
  const [density, setDensity] = useState<Density>("compact");
  const [count, setCount] = useState(0);
  const colors = semanticTokens(brand, theme);
  const body = contrastRatio(colors.text, colors.surface);
  const action = contrastRatio(colors.onPrimary, colors.primary);
  const spacing = spacingTokens(density);
  return (
    <Workshop
      label="Design token lab"
      title="Change a whole mini design system through semantic tokens"
      instructions="Switch brand, local theme and spacing density. The same card and action components use the new semantic values. Compare the computed text contrast ratios; the preview does not change the platform theme."
    >
      <Choices
        label="Brand"
        choices={[
          ["teal", "Teal brand"],
          ["indigo", "Indigo brand"],
        ]}
        value={brand}
        onChange={setBrand}
      />
      <Choices
        label="Preview theme"
        choices={[
          ["light", "Light preview"],
          ["dark", "Dark preview"],
        ]}
        value={theme}
        onChange={setTheme}
      />
      <Choices
        label="Spacing"
        choices={[
          ["compact", "Compact"],
          ["comfortable", "Comfortable"],
        ]}
        value={density}
        onChange={setDensity}
      />
      <StoryBeat
        person="ravi"
        pose="happy"
        quote="Change action, surface and spacing meanings centrally instead of editing each screen."
      />
      <Preview brand={brand} theme={theme} density={density}>
        <TaskCard
          title="Release checklist"
          description="Review the task before publishing."
          actions={
            <TaskAction onPress={() => setCount((value) => value + 1)}>Save task</TaskAction>
          }
        />
        <TaskCard
          title="Draft task"
          description="The same semantic colors work in both card instances."
          actions={
            <TaskAction intent="danger" onPress={() => setCount((value) => value + 1)}>
              Delete draft (demo)
            </TaskAction>
          }
        />
      </Preview>
      <div className="architecture-provider-node">
        <strong>Resolved semantic tokens</strong>
        <p>
          surface: {colors.surface} · text: {colors.text}
        </p>
        <p>
          primary: {colors.primary} · on-primary: {colors.onPrimary}
        </p>
        <p>
          gap: {spacing.gap}px · padding: {spacing.padding}px · radius: {spacing.radius}px
        </p>
      </div>
      <Result
        title={
          "Text contrast: " + body.toFixed(2) + ":1 · Primary action: " + action.toFixed(2) + ":1"
        }
      >
        <p>
          Both meet the normal-text 4.5:1 contrast criterion in this fixture. The selected {brand}{" "}
          brand uses {theme} colors and {density} spacing. This calculation checks only these opaque
          color pairs, not the entire interface. Sample actions: {count}.
        </p>
      </Result>
      <Reset
        onReset={() => {
          setBrand("teal");
          setTheme("light");
          setDensity("compact");
          setCount(0);
        }}
      />
    </Workshop>
  );
}

export function ContainerLayoutLab() {
  const [width, setWidth] = useState("280");
  const [count, setCount] = useState(0);
  return (
    <Workshop
      label="Container layout lab"
      title="Let a component adapt to its own available width"
      instructions="Choose a requested container width. The preview is capped by the actual lesson width. A real CSS container query switches from one column to two at 420 CSS pixels; the browser, not a simulated breakpoint, chooses the layout. Resize the browser too."
    >
      <Choices
        label="Requested width"
        choices={[
          ["280", "280px"],
          ["480", "480px"],
          ["640", "640px"],
        ]}
        value={width}
        onChange={setWidth}
      />
      <StoryBeat
        person="asha"
        pose="think"
        quote="The same task component must fit a narrow sidebar and a wider workspace."
      />
      <div
        className="ds-container-demo"
        style={{ width: Number(width), maxWidth: "100%" }}
        data-testid="container-demo"
      >
        <Preview>
          <div className="ds-layout-grid" data-testid="container-grid">
            <TaskCard
              title="Task details"
              description="Review a long task title and its description."
              actions={
                <TaskAction onPress={() => setCount((value) => value + 1)}>Open task</TaskAction>
              }
            />
            <TaskCard
              title="Activity"
              description="A second panel that moves below on a narrow container."
              actions={
                <TaskAction intent="secondary" onPress={() => setCount((value) => value + 1)}>
                  View history
                </TaskAction>
              }
            />
          </div>
        </Preview>
      </div>
      <Result title={"Requested width: " + width + "px"}>
        <p>
          {Number(width) >= containerThreshold
            ? "The requested width can accommodate the wider layout if space is available."
            : "The requested width calls for the narrow layout."}{" "}
          Actual layout depends on the available container. Threshold: {containerThreshold}px. There
          is no horizontal page overflow in the intended layout. Sample actions: {count}.
        </p>
      </Result>
      <Reset
        onReset={() => {
          setWidth("280");
          setCount(0);
        }}
      />
    </Workshop>
  );
}

export function ReusableFormLab() {
  const [state, setState] = useState(createForm);
  const [server, setServer] = useState<"accept" | "reject">("accept");
  const titleRef = useRef<HTMLInputElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const dueId = useId();
  const pending = state.phase === "pending";
  const saved = state.phase === "saved";
  const act = (action: FormAction) => setState((current) => formReducer(current, action));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || saved) return;
    const errors = validateDraft(state.draft);
    act({ type: "submit" });
    if (errors.title) titleRef.current?.focus();
    else if (errors.due) dueRef.current?.focus();
  }
  function edit(field: Field, value: string) {
    act({ type: "edit", field, value });
  }
  return (
    <Workshop
      label="Reusable form lab"
      title="Build a form with clear ownership, errors and submission states"
      instructions="Submit the empty form and inspect field errors and focus. Enter a title and a due date, then save. Deliver an accepted or rejected local response. Pending submissions lock the fields, and a rejection preserves the draft. No network or persistence is used."
    >
      <Choices
        label="Response fixture"
        choices={[
          ["accept", "Server accepts"],
          ["reject", "Server rejects title"],
        ]}
        value={server}
        onChange={setServer}
      />
      <StoryBeat
        person="asha"
        pose={state.phase === "rejected" ? "worried" : saved ? "happy" : pending ? "wait" : "think"}
        quote={
          state.phase === "rejected"
            ? "Keep my values and show exactly what I need to fix."
            : pending
              ? "Show that one request is in progress."
              : saved
                ? "My task was accepted by the sample service."
                : "Help me enter a valid task."
        }
      />
      <form
        className="architecture-provider-node ds-form-demo"
        aria-label="Task draft form"
        noValidate
        onSubmit={submit}
      >
        <label className="ds-field" htmlFor={titleId}>
          Task title (required)
          <input
            ref={titleRef}
            id={titleId}
            value={state.draft.title}
            required
            disabled={pending}
            aria-invalid={!!state.errors.title}
            aria-describedby={
              titleId + "-help" + (state.errors.title ? " " + titleId + "-error" : "")
            }
            onChange={(event) => edit("title", event.target.value)}
          />
        </label>
        <p id={titleId + "-help"}>Enter 3–60 characters.</p>
        {state.errors.title && (
          <p id={titleId + "-error"} className="ds-field-error">
            {state.errors.title}
          </p>
        )}
        <label className="ds-field" htmlFor={dueId}>
          Due date (required)
          <input
            ref={dueRef}
            id={dueId}
            type="date"
            required
            value={state.draft.due}
            disabled={pending}
            aria-invalid={!!state.errors.due}
            aria-describedby={state.errors.due ? dueId + "-error" : undefined}
            onChange={(event) => edit("due", event.target.value)}
          />
        </label>
        {state.errors.due && (
          <p id={dueId + "-error"} className="ds-field-error">
            {state.errors.due}
          </p>
        )}
        <div className="story-action-row">
          <button type="submit" className={primary} disabled={pending || saved} aria-busy={pending}>
            {pending ? "Saving…" : saved ? "Saved" : "Save task"}
          </button>
        </div>
      </form>
      <Result title={state.message}>
        <p>
          {pending
            ? "The draft is locked while the request is pending. Deliver the local response below."
            : saved
              ? "Edit a field to start a new draft change."
              : state.phase === "rejected"
                ? "Change the title and retry. Client validation is not authoritative."
                : "The browser owns the draft in React state."}
        </p>
      </Result>
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          disabled={!pending}
          onClick={() => {
            act({ type: "resolve", accepted: server === "accept" });
          }}
        >
          Deliver response
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            act({ type: "reset" });
            setServer("accept");
          }}
        >
          Reset
        </button>
      </div>
    </Workshop>
  );
}

export function AccessibleReorderLab() {
  const [items, setItems] = useState(boardItems);
  const [message, setMessage] = useState("Original task order");
  function move(id: string, direction: -1 | 1) {
    const next = moveItem(items, id, direction);
    if (next === items) return;
    setItems(next);
    const position = next.findIndex((item) => item.id === id);
    setMessage(
      next[position].label + " moved to position " + (position + 1) + " of " + next.length,
    );
  }
  return (
    <Workshop
      label="Accessible reorder lab"
      title="Reorder a board without requiring drag and drop"
      instructions="Use Move up and Move down with touch, mouse or keyboard. The list is rendered in the actual new order and task identity remains stable. Boundary buttons use aria-disabled so a focused control is not removed or disabled natively after a move. The handler rejects invalid moves."
    >
      <StoryBeat
        person="asha"
        pose="tap"
        quote="I should be able to reorder tasks even when I cannot use a dragging gesture."
      />
      <div role="list" aria-label="Task order" className="architecture-provider-node">
        {items.map((item, index) => (
          <div key={item.id} role="listitem" className="ds-reorder-row">
            <strong>
              {index + 1}. {item.label}
            </strong>
            <div className="story-action-row">
              <button
                type="button"
                className={secondary}
                aria-label={"Move up: " + item.label}
                aria-disabled={index === 0}
                onClick={() => move(item.id, -1)}
              >
                Move up
              </button>
              <button
                type="button"
                className={secondary}
                aria-label={"Move down: " + item.label}
                aria-disabled={index === items.length - 1}
                onClick={() => move(item.id, 1)}
              >
                Move down
              </button>
            </div>
          </div>
        ))}
      </div>
      <Result title={message}>
        <p>
          Current order: {items.map((item) => item.label).join(" → ")}. Order is stored by stable
          task identifier. Moving a task does not create a different task.
        </p>
      </Result>
      <Reset
        onReset={() => {
          setItems(boardItems);
          setMessage("Original task order");
        }}
      />
    </Workshop>
  );
}

type Change = "compatible" | "spacing" | "breaking";
const contracts: Record<Change, ComponentContract> = {
  compatible: releasedContract,
  spacing: { ...releasedContract, gap: 16 },
  breaking: { ...releasedContract, label: "Go", element: "div", event: "onClick", minTarget: 28 },
};
export function DesignReleaseLab() {
  const [change, setChange] = useState<Change>("compatible");
  const [checked, setChecked] = useState(false);
  const [count, setCount] = useState(0);
  const candidate = contracts[change];
  const result = compareContract(candidate);
  return (
    <Workshop
      label="Design release lab"
      title="Review component changes before publishing a design system release"
      instructions="Choose a candidate change and compare the approved baseline with the proposed contract. Run the deterministic checks. A changed spacing needs review; a renamed event or lost button semantics can break consumers. The invalid contract is shown as text, never implemented as an inaccessible interactive control."
    >
      <Choices
        label="Candidate change"
        choices={[
          ["compatible", "Compatible change"],
          ["spacing", "Spacing change"],
          ["breaking", "Breaking contract"],
        ]}
        value={change}
        onChange={(value) => {
          setChange(value);
          setChecked(false);
        }}
      />
      <StoryBeat
        person="ravi"
        pose={checked && result.breaking ? "worried" : "explain"}
        quote="A screenshot review is useful, but a release also needs behavior and public interface tests."
      />
      <Preview>
        <div className="ds-task-card" style={{ gap: releasedContract.gap }}>
          <strong>Approved baseline</strong>
          <p>
            Event: {releasedContract.event} · gap: {releasedContract.gap}px
          </p>
          <TaskAction onPress={() => setCount((value) => value + 1)}>Save task</TaskAction>
        </div>
        <div className="ds-task-card" style={{ gap: candidate.gap }}>
          <strong>Candidate</strong>
          <p>
            Event: {candidate.event} · gap: {candidate.gap}px · element: {candidate.element} ·
            target policy: {candidate.minTarget}px
          </p>
          {change === "breaking" ? (
            <p>Proposed label: {candidate.label}. Unsafe interactive version not rendered.</p>
          ) : (
            <TaskAction onPress={() => setCount((value) => value + 1)}>Save task</TaskAction>
          )}
        </div>
      </Preview>
      {checked && (
        <div className="architecture-provider-node" role="list" aria-label="Contract checks">
          {result.checks.map((check) => (
            <div role="listitem" key={check.label}>
              <strong>
                {check.passed ? "Pass" : "Review"} · {check.label}
              </strong>
              <p>{check.detail}</p>
            </div>
          ))}
        </div>
      )}
      <Result
        title={
          !checked
            ? "Ready for comparison"
            : result.breaking
              ? "Breaking change · migration required"
              : result.needsReview
                ? "Visual change · approval required"
                : "Contract checks passed"
        }
      >
        <p>
          {checked
            ? "The comparison is complete; use the listed checks to decide whether to release."
            : "Run the comparison before approving the candidate."}{" "}
          These are modeled contract checks, not a pixel-diff screenshot runner. Sample callbacks:{" "}
          {count}.
        </p>
      </Result>
      <div className="story-action-row">
        <button type="button" className={primary} onClick={() => setChecked(true)}>
          Run contract checks
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            setChange("compatible");
            setChecked(false);
            setCount(0);
          }}
        >
          Reset
        </button>
      </div>
    </Workshop>
  );
}
