"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  contrastAssessment,
  inviteErrors,
  matchingTasks,
  moveActive,
  noticeText,
  tabDestination,
  transitionNotice,
  type ContrastFixture,
  type InviteDraft,
  type InviteField,
  type Notice,
  type TaskOption,
} from "@/lib/inclusive-experience-lab";
import { contrastRatio } from "@/lib/ui-architecture-lab";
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
        <span className="eyebrow">Inclusive experiences · Guided experiment</span>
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
function Insight({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="story-insight">
      <strong>{title}</strong>
      {children}
    </div>
  );
}

export function SemanticNameLab() {
  const [mode, setMode] = useState<"name" | "description" | "image">("name");
  const [calls, setCalls] = useState(0);
  const id = useId();
  return (
    <Workshop
      label="Semantic name lab"
      title="Explore the difference between visible content, accessible names and descriptions"
      instructions="Choose a semantic example and inspect its role, name and description. The controls are actual native elements; the explanation is a simplified inspection of their explicit markup, not a simulated screen reader."
    >
      <Choices
        label="Semantic example"
        choices={[
          ["name", "Named button"],
          ["description", "Described field"],
          ["image", "Meaningful image"],
        ]}
        value={mode}
        onChange={setMode}
      />
      <StoryBeat
        person="ravi"
        pose="explain"
        quote="A control needs an understandable name, not only a visual shape."
      />
      <div className="architecture-provider-node">
        {mode === "name" ? (
          <div className="story-action-row">
            <button
              type="button"
              className={primary}
              aria-label="Open task: Release checklist"
              onClick={() => setCalls((value) => value + 1)}
            >
              Open task
            </button>
          </div>
        ) : mode === "description" ? (
          <>
            <label className="ds-field" htmlFor={id}>
              Task title
              <input id={id} aria-describedby={id + "-help"} defaultValue="Release checklist" />
            </label>
            <p id={id + "-help"}>Use a short, meaningful title.</p>
          </>
        ) : (
          <svg
            viewBox="0 0 260 92"
            className="inclusive-image"
            role="img"
            aria-labelledby={id + "-image"}
          >
            <title id={id + "-image"}>Three tasks: two complete, one pending</title>
            {[0, 1, 2].map((index) => (
              <g key={index}>
                <rect
                  x={12 + index * 84}
                  y="12"
                  width="68"
                  height="68"
                  rx="8"
                  fill={index < 2 ? "#115e59" : "#475569"}
                />
                {index < 2 ? (
                  <path
                    d={`M${30 + index * 84} 46 l10 10 l20 -22`}
                    stroke="white"
                    strokeWidth="5"
                    fill="none"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M214 30V47L226 54"
                    stroke="white"
                    strokeWidth="5"
                    fill="none"
                    strokeLinecap="round"
                  />
                )}
              </g>
            ))}
          </svg>
        )}
      </div>
      <Insight
        title={
          mode === "name"
            ? "Role: button · Name: Open task: Release checklist"
            : mode === "description"
              ? "Role: textbox · Name: Task title"
              : "Role: image · Name: Three tasks: two complete, one pending"
        }
      >
        <p>
          {mode === "description"
            ? "Description: Use a short, meaningful title."
            : mode === "image"
              ? "The image has an explicit equivalent. Decorative illustrations should be excluded when they add no information."
              : "The accessible name starts with the visible label. Activations: " + calls + "."}
        </p>
      </Insight>
      <Reset
        onReset={() => {
          setMode("name");
          setCalls(0);
        }}
      />
    </Workshop>
  );
}

const tabLabels = ["Overview", "Activity", "Settings"] as const;
const tabDescriptions = [
  "Three tasks are assigned to Asha.",
  "The last task update was accepted.",
  "Workspace preferences belong here.",
] as const;
export function KeyboardTabsLab() {
  const [selected, setSelected] = useState(0);
  const [focused, setFocused] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = tabDestination(tabLabels.length, index, event.key);
    if (next === null) return;
    event.preventDefault();
    setFocused(next);
    refs.current[next]?.focus();
  }
  return (
    <Workshop
      label="Keyboard tabs lab"
      title="Move focus independently of selection in manual-activation tabs"
      instructions="Tab into the tab list. Use Left and Right arrows, Home and End to move focus; Enter or Space selects the focused tab. Clicking or tapping also selects it. The other tabs are outside the normal Tab sequence."
    >
      <StoryBeat
        person="asha"
        pose="think"
        quote="I want to explore available tabs without unexpectedly replacing the content until I activate one."
      />
      <div className="architecture-provider-node">
        <div
          className="story-action-row"
          role="tablist"
          aria-label="Task workspace views"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(selected);
          }}
        >
          {tabLabels.map((name, index) => (
            <button
              key={name}
              ref={(element) => {
                refs.current[index] = element;
              }}
              className={secondary + " inclusive-tab"}
              type="button"
              role="tab"
              id={id + "-tab-" + index}
              aria-controls={id + "-panel-" + index}
              aria-selected={selected === index}
              tabIndex={focused === index ? 0 : -1}
              onFocus={() => setFocused(index)}
              onKeyDown={(event) => navigate(event, index)}
              onClick={() => {
                setSelected(index);
                setFocused(index);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        {tabLabels.map((name, index) => (
          <div
            key={name}
            className="inclusive-panel"
            role="tabpanel"
            id={id + "-panel-" + index}
            aria-labelledby={id + "-tab-" + index}
            hidden={selected !== index}
            tabIndex={0}
          >
            <strong>{name} content</strong>
            <p>{tabDescriptions[index]}</p>
          </div>
        ))}
      </div>
      <Insight
        title={"Focused tab: " + tabLabels[focused] + " · Selected tab: " + tabLabels[selected]}
      >
        <p>
          {focused === selected
            ? "Focus and selection agree."
            : "Focus moved without changing the visible panel."}{" "}
          Arrow navigation changes the roving tab stop; native button activation changes the
          selected panel.
        </p>
      </Insight>
      <Reset
        onReset={() => {
          setSelected(0);
          setFocused(0);
        }}
      />
    </Workshop>
  );
}

export function ModalFocusLab() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [message, setMessage] = useState("Dialog closed");
  const id = useId();
  function open() {
    const element = dialog.current;
    if (!element || element.open) return;
    element.returnValue = "";
    element.showModal();
    cancel.current?.focus();
    setMessage("Dialog open");
  }
  function close(value: string) {
    dialog.current?.close(value);
  }
  return (
    <Workshop
      label="Modal focus lab"
      title="Open a native modal dialog and restore focus on dismissal"
      instructions="Open the sample confirmation. Focus starts on Cancel. Tab and Shift+Tab navigate inside the modal; Escape dismisses it. Cancel or Confirm returns focus to the opener. This confirmation changes only local lesson text."
    >
      <StoryBeat
        person="asha"
        pose="think"
        quote="When a confirmation interrupts my work, I need a predictable way to dismiss it and return."
      />
      <div className="architecture-provider-node">
        <strong>Task: Release checklist</strong>
        <div className="story-action-row">
          <button ref={trigger} type="button" className={primary} onClick={open}>
            Open confirmation
          </button>
          <button
            type="button"
            className={secondary}
            onClick={() => setMessage("Background action used")}
          >
            Background action
          </button>
        </div>
      </div>
      <dialog
        className="inclusive-dialog"
        ref={dialog}
        aria-labelledby={id + "-heading"}
        aria-describedby={id + "-description"}
        onCancel={() => {
          if (dialog.current) dialog.current.returnValue = "cancel";
        }}
        onClose={() => {
          setMessage(
            dialog.current?.returnValue === "confirm"
              ? "Confirmed locally · dialog closed"
              : "Cancelled · dialog closed",
          );
          trigger.current?.focus();
        }}
      >
        <h2 id={id + "-heading"}>Archive task?</h2>
        <p id={id + "-description"}>This demonstration does not modify a real task.</p>
        <div className="story-action-row">
          <button ref={cancel} type="button" className={secondary} onClick={() => close("cancel")}>
            Cancel
          </button>
          <button type="button" className={primary} onClick={() => close("confirm")}>
            Confirm
          </button>
        </div>
      </dialog>
      <Insight title={message}>
        <p>
          {message === "Dialog open"
            ? "Focus starts on Cancel, the non-destructive action."
            : "The invoking button is available again."}{" "}
          Native showModal makes the rest of the document inert to interaction while the modal is
          open. This lab explicitly restores the invoking control when the dialog closes.
        </p>
      </Insight>
      <Reset onReset={() => setMessage("Dialog closed")} />
    </Workshop>
  );
}

const menuItems = ["Copy task name", "Mark task reviewed", "Open task details"] as const;
export function ActionMenuLab() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [message, setMessage] = useState("No action selected");
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  useLayoutEffect(() => {
    if (open) items.current[active]?.focus();
  }, [open, active]);
  function show(index: number) {
    setActive(index);
    setOpen(true);
  }
  function close(restore: boolean) {
    setOpen(false);
    if (restore) trigger.current?.focus();
  }
  function choose(index: number) {
    setMessage("Selected: " + menuItems[index]);
    close(true);
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowDown") next = moveActive(menuItems.length, index, 1);
    if (event.key === "ArrowUp") next = moveActive(menuItems.length, index, -1);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = menuItems.length - 1;
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }
    if (event.key === "Tab") {
      close(true);
      return;
    }
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    items.current[next]?.focus();
  }
  return (
    <Workshop
      label="Action menu lab"
      title="Operate a command menu with a defined keyboard contract"
      instructions="Open Task actions using Enter, Space or an arrow key. Use Up and Down arrows, Home and End to move between commands. Activate one with Enter or Space; Escape returns to the trigger. Tab leaves the menu. All actions only update lesson text."
    >
      <StoryBeat
        person="ravi"
        pose="explain"
        quote="A menu is a command widget, not a collection of ordinary navigation links."
      />
      <div
        className="architecture-provider-node"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close(false);
        }}
      >
        <div className="story-action-row">
          <button
            ref={trigger}
            type="button"
            className={primary}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => (open ? close(true) : show(0))}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                show(event.key === "ArrowDown" ? 0 : menuItems.length - 1);
              }
            }}
          >
            Task actions
          </button>
        </div>
        <div
          className="inclusive-menu"
          id={id}
          role="menu"
          aria-label="Task actions"
          hidden={!open}
        >
          {menuItems.map((name, index) => (
            <button
              key={name}
              ref={(element) => {
                items.current[index] = element;
              }}
              role="menuitem"
              tabIndex={-1}
              className={secondary}
              type="button"
              onKeyDown={(event) => navigate(event, index)}
              onClick={() => choose(index)}
              onFocus={() => setActive(index)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <Insight title={message}>
        <p>
          {open
            ? "The active command is " + menuItems[active] + "."
            : "The menu is closed; its commands are not available for navigation."}{" "}
          Menu commands share the same composite keyboard contract. Ordinary navigation often works
          better with normal links and disclosure buttons.
        </p>
      </Insight>
      <Reset
        onReset={() => {
          close(false);
          setMessage("No action selected");
          setActive(0);
        }}
      />
    </Workshop>
  );
}

export function AccessibleComboboxLab() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [selected, setSelected] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const options = matchingTasks(query);
  const expanded = open && options.length > 0;
  const activeOption = expanded ? options[active] : undefined;
  function choose(option: TaskOption) {
    setQuery(option.label);
    setSelected(option.label);
    setOpen(false);
    setActive(-1);
    input.current?.focus();
  }
  function key(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!options.length) return;
      event.preventDefault();
      setOpen(true);
      setActive(
        moveActive(options.length, expanded ? active : -1, event.key === "ArrowDown" ? 1 : -1),
      );
    } else if (event.key === "Enter" && activeOption) {
      event.preventDefault();
      choose(activeOption);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
    } else if (event.key === "Tab") {
      setOpen(false);
      setActive(-1);
    }
  }
  return (
    <Workshop
      label="Accessible combobox lab"
      title="Filter a real suggestion list while focus remains on the input"
      instructions="Type Build or another part of a task name. Press Down or Up to highlight a result, Enter to choose it, or Escape to close suggestions. You can also tap an option. The input keeps DOM focus; the active-descendant relationship identifies the highlighted option."
    >
      <StoryBeat
        person="asha"
        pose="tap"
        quote="I should be able to find a task using a keyboard or a touch screen."
      />
      <div className="architecture-provider-node">
        <label className="ds-field" htmlFor={id}>
          Find task
          <input
            ref={input}
            id={id}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls={id + "-list"}
            aria-activedescendant={activeOption ? id + "-" + activeOption.id : undefined}
            aria-describedby={id + "-help"}
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected("");
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={key}
            onBlur={() => {
              setOpen(false);
              setActive(-1);
            }}
          />
        </label>
        <p id={id + "-help"}>Type to filter. Use arrows, Enter and Escape.</p>
        <div
          id={id + "-list"}
          role="listbox"
          aria-label="Matching tasks"
          className="inclusive-options"
          hidden={!expanded}
        >
          {options.map((option, index) => (
            <div
              key={option.id}
              id={id + "-" + option.id}
              role="option"
              aria-selected={active === index}
              className="inclusive-option"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
            >
              {option.label}
            </div>
          ))}
        </div>
        <p role="status">
          {open
            ? options.length
              ? options.length + " matching tasks."
              : "No matching tasks."
            : selected
              ? "Selected: " + selected
              : "Type a task name or press Down."}
        </p>
      </div>
      <Insight title={activeOption ? "Active option: " + activeOption.label : "No active option"}>
        <p>
          {selected ? "Chosen task: " + selected + "." : "No task selected."}{" "}
          {activeOption
            ? " DOM focus stays on the input while the option is active."
            : " No option is referenced by the input."}{" "}
          The model does not submit or fetch data.
        </p>
      </Insight>
      <Reset
        onReset={() => {
          setQuery("");
          setSelected("");
          setOpen(false);
          setActive(-1);
        }}
      />
    </Workshop>
  );
}

export function LiveAnnouncementLab() {
  const [state, setState] = useState<Notice>("idle");
  const act = (action: "start" | "accept" | "fail" | "reset") =>
    setState((current) => transitionNotice(current, action));
  return (
    <Workshop
      label="Live announcement lab"
      title="Publish meaningful asynchronous status changes without moving focus"
      instructions="Start a local save, then deliver success or failure. The actual status region is mounted from the beginning and its text changes when the operation changes. Focus stays on the control you use. A screen reader may announce changes according to its own settings."
    >
      <StoryBeat
        person="asha"
        pose={
          state === "pending"
            ? "wait"
            : state === "saved"
              ? "happy"
              : state === "failed"
                ? "worried"
                : "think"
        }
        quote="Tell me whether my draft saved without forcing me to leave the control I am using."
      />
      <div className="architecture-provider-node">
        <strong>Task draft · Local operation</strong>
        <p role="status" aria-atomic="true" className="inclusive-notice">
          {noticeText[state]}
        </p>
        <div className="story-action-row">
          <button
            type="button"
            className={primary}
            aria-disabled={state === "pending"}
            onClick={() => act("start")}
          >
            {state === "failed" ? "Retry save" : "Start save"}
          </button>
          <button
            type="button"
            className={secondary}
            aria-disabled={state !== "pending"}
            onClick={() => act("accept")}
          >
            Deliver success
          </button>
          <button
            type="button"
            className={secondary}
            aria-disabled={state !== "pending"}
            onClick={() => act("fail")}
          >
            Deliver failure
          </button>
        </div>
      </div>
      <Insight title={"Operation state: " + state}>
        <p>
          {state === "idle"
            ? "The region is already present before an update."
            : "The operation changed the text in the same status region."}{" "}
          Role status provides a polite live region. Use assertive alerts sparingly for urgent
          information; do not announce every harmless visual update. This is not a screen-reader
          output recording.
        </p>
      </Insight>
      <Reset onReset={() => act("reset")} />
    </Workshop>
  );
}

export function ContrastInspectionLab() {
  const [fixture, setFixture] = useState<ContrastFixture>("weak");
  const [size, setSize] = useState<"normal" | "large">("normal");
  const result = contrastAssessment(fixture, size === "large", contrastRatio);
  return (
    <Workshop
      label="Contrast inspection lab"
      title="Calculate whether a proposed opaque text color pair meets a contrast threshold"
      instructions="Choose a proposed pair and text category. The two color swatches contain no text, so the intentionally weak fixture does not create a low-contrast reading experience. Compare the calculated ratio with the appropriate normal or large-text threshold."
    >
      <Choices
        label="Color fixture"
        choices={[
          ["weak", "Weak pair"],
          ["light", "Readable light pair"],
          ["dark", "Readable dark pair"],
        ]}
        value={fixture}
        onChange={setFixture}
      />
      <Choices
        label="Text category"
        choices={[
          ["normal", "Normal text"],
          ["large", "Large text"],
        ]}
        value={size}
        onChange={setSize}
      />
      <StoryBeat
        person="ravi"
        pose={result.passes ? "happy" : "think"}
        quote="Color contrast is a measurable relationship, not a guess from the palette."
      />
      <div className="architecture-provider-node">
        <div className="inclusive-swatches" aria-hidden="true">
          <span style={{ background: result.foreground }} />
          <span style={{ background: result.background }} />
        </div>
        <p>
          Foreground: {result.foreground} · Background: {result.background}
        </p>
        <p>Required ratio for this category: {result.threshold}:1</p>
        <p role="status">
          {result.passes ? "Meets" : "Does not meet"} the selected contrast criterion ·{" "}
          {result.ratio.toFixed(2)}:1
        </p>
      </div>
      <Insight title="Scope of this calculation">
        <p>
          {result.passes
            ? "The selected pair passes this text-size criterion."
            : "The selected pair needs more contrast for this text-size criterion."}{" "}
          These are opaque sRGB color pairs, not a full accessibility score. Real rendered text,
          focus indicators, state distinctions and graphical controls require separate evaluation.
        </p>
      </Insight>
      <Reset
        onReset={() => {
          setFixture("weak");
          setSize("normal");
        }}
      />
    </Workshop>
  );
}

export function ReflowMotionLab() {
  const [width, setWidth] = useState("320");
  const [scale, setScale] = useState("100");
  const [motion, setMotion] = useState<"on" | "off">("on");
  const [done, setDone] = useState(false);
  return (
    <Workshop
      label="Reflow and motion lab"
      title="Keep meaning and controls usable as text grows and motion is reduced"
      instructions="Choose a requested preview width and text size. The real preview wraps within its parent; it does not change browser zoom. Toggle completion and compare local motion settings. The system reduced-motion preference always overrides this sample's motion option."
    >
      <Choices
        label="Preview width"
        choices={[
          ["320", "320px"],
          ["640", "640px"],
        ]}
        value={width}
        onChange={setWidth}
      />
      <Choices
        label="Preview text scale"
        choices={[
          ["100", "100% text"],
          ["200", "200% text"],
        ]}
        value={scale}
        onChange={setScale}
      />
      <Choices
        label="Preview motion"
        choices={[
          ["on", "Allow motion"],
          ["off", "Reduce motion"],
        ]}
        value={motion}
        onChange={setMotion}
      />
      <StoryBeat
        person="asha"
        pose="explain"
        quote="I need readable information even when the text is larger or animations are uncomfortable."
      />
      <div
        className="inclusive-reflow architecture-provider-node"
        data-motion={motion}
        style={{ width: Number(width), maxWidth: "100%", fontSize: scale === "200" ? 32 : 16 }}
      >
        <strong>Release checklist</strong>
        <p>A long task description wraps naturally instead of covering nearby actions.</p>
        <p className="inclusive-motion-result" data-complete={done}>
          <span aria-hidden="true">{done ? "✓" : "○"}</span>{" "}
          {done ? "Task complete" : "Task pending"}
        </p>
        <div className="story-action-row">
          <button type="button" className={primary} onClick={() => setDone((value) => !value)}>
            {done ? "Mark pending" : "Mark complete"}
          </button>
        </div>
      </div>
      <Insight title={done ? "Task complete" : "Task pending"}>
        <p>
          The sample requests {width}px width and {scale}% text size. Motion is{" "}
          {motion === "on"
            ? "enabled in the sample unless the system requests reduced motion"
            : "disabled in the sample"}
          . State is conveyed through text, not motion or color alone. A 200% local text sample is
          not a substitute for testing actual browser zoom, reflow and user text spacing.
        </p>
      </Insight>
      <Reset
        onReset={() => {
          setWidth("320");
          setScale("100");
          setMotion("on");
          setDone(false);
        }}
      />
    </Workshop>
  );
}

export function AccessibleErrorSummaryLab() {
  const [draft, setDraft] = useState<InviteDraft>({ email: "", role: "" });
  const [errors, setErrors] = useState<Partial<Record<InviteField, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [invalidAttempt, setInvalidAttempt] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLSelectElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    if (invalidAttempt > 0) summary.current?.focus();
  }, [invalidAttempt]);
  function edit(field: InviteField, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitted(false);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = inviteErrors(draft);
    setErrors(next);
    setSubmitted(!next.email && !next.role);
    if (next.email || next.role) setInvalidAttempt((value) => value + 1);
  }
  return (
    <Workshop
      label="Accessible error summary lab"
      title="Recover from multiple form errors without losing entered values"
      instructions="Submit the empty sample form. Focus moves to an always-mounted error summary; its error buttons move focus to the appropriate fields. Correct the fields and submit again. Use a fictional email address such as learner@example.com. Nothing is sent or stored."
    >
      <StoryBeat
        person="asha"
        pose={submitted ? "happy" : "think"}
        quote="Explain what is wrong and take me directly to the field I need to fix."
      />
      <form
        noValidate
        aria-label="Sample invitation form"
        className="architecture-provider-node inclusive-form"
        onSubmit={submit}
      >
        <div
          ref={summary}
          tabIndex={-1}
          aria-labelledby={id + "-summary-heading"}
          role="group"
          className="inclusive-summary"
        >
          <strong id={id + "-summary-heading"}>
            {errors.email || errors.role ? "Correct the following fields" : "Validation summary"}
          </strong>
          {errors.email || errors.role ? (
            <div className="story-action-row">
              {errors.email && (
                <button
                  type="button"
                  className={secondary}
                  onClick={() => emailRef.current?.focus()}
                >
                  Email: {errors.email}
                </button>
              )}
              {errors.role && (
                <button
                  type="button"
                  className={secondary}
                  onClick={() => roleRef.current?.focus()}
                >
                  Role: {errors.role}
                </button>
              )}
            </div>
          ) : (
            <p>{submitted ? "Both fields passed the local checks." : "No errors to review."}</p>
          )}
        </div>
        <label className="ds-field" htmlFor={id + "-email"}>
          Email address (required)
          <input
            ref={emailRef}
            id={id + "-email"}
            type="email"
            required
            value={draft.email}
            aria-invalid={!!errors.email}
            aria-describedby={id + "-email-help" + (errors.email ? " " + id + "-email-error" : "")}
            onChange={(event) => edit("email", event.target.value)}
          />
        </label>
        <p id={id + "-email-help"}>Example: learner@example.com</p>
        {errors.email && (
          <p className="ds-field-error" id={id + "-email-error"}>
            {errors.email}
          </p>
        )}
        <label className="ds-field" htmlFor={id + "-role"}>
          Workspace role (required)
          <select
            className="inclusive-select"
            ref={roleRef}
            id={id + "-role"}
            required
            value={draft.role}
            aria-invalid={!!errors.role}
            aria-describedby={errors.role ? id + "-role-error" : undefined}
            onChange={(event) => edit("role", event.target.value)}
          >
            <option value="">Choose a role</option>
            <option value="viewer">Viewer</option>
            <option value="editor">Editor</option>
          </select>
        </label>
        {errors.role && (
          <p className="ds-field-error" id={id + "-role-error"}>
            {errors.role}
          </p>
        )}
        <div className="story-action-row">
          <button type="submit" className={primary}>
            Validate invitation
          </button>
        </div>
        <p role="status">
          {submitted
            ? "Local validation passed. No invitation was sent."
            : errors.email || errors.role
              ? "Validation found errors."
              : "Ready to validate."}
        </p>
      </form>
      <Insight title="Client validation is a recovery aid">
        <p>
          {Number(Boolean(errors.email)) + Number(Boolean(errors.role))} fields currently have
          validation errors. The email rule is a small teaching fixture, not complete email
          deliverability validation. The service must still validate and authorize a real
          invitation.
        </p>
      </Insight>
      <Reset
        onReset={() => {
          setDraft({ email: "", role: "" });
          setErrors({});
          setSubmitted(false);
        }}
      />
    </Workshop>
  );
}
