"use client";

import { Check, X } from "lucide-react";
import { useId, useRef, useState, useSyncExternalStore } from "react";

type LessonOption = { value: string | number; label: string };
type LessonSelectProps = {
  id?: string;
  label: string;
  value: string | number;
  options: readonly LessonOption[];
  onValueChange: (value: string) => void;
  disabled?: boolean;
};

const touchQuery = "(hover: none), (pointer: coarse)";
const forcedColorsQuery = "(forced-colors: active)";

function subscribe(listener: () => void) {
  const queries = [window.matchMedia(touchQuery), window.matchMedia(forcedColorsQuery)];
  queries.forEach((query) => query.addEventListener("change", listener));
  return () => queries.forEach((query) => query.removeEventListener("change", listener));
}

function needsTouchPicker() {
  return (
    window.matchMedia(touchQuery).matches &&
    !window.matchMedia(forcedColorsQuery).matches &&
    !CSS.supports("appearance", "base-select") &&
    typeof HTMLDialogElement !== "undefined" &&
    typeof HTMLDialogElement.prototype.showModal === "function"
  );
}

/** Use the native control wherever possible, with a themed picker for older touch browsers. */
export function LessonSelect(props: LessonSelectProps) {
  const generatedId = useId();
  const controlId = props.id ?? generatedId;
  const touchPicker = useSyncExternalStore(subscribe, needsTouchPicker, () => false);

  return (
    <div className="lesson-field">
      <label htmlFor={controlId} id={controlId + "-label"}>
        {props.label}
      </label>
      {touchPicker ? (
        <TouchPicker {...props} id={controlId} />
      ) : (
        <span className="lesson-select">
          <select
            id={controlId}
            value={props.value}
            disabled={props.disabled}
            onChange={(event) => props.onValueChange(event.target.value)}
            className="lesson-select-control"
          >
            {props.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </span>
      )}
    </div>
  );
}

function TouchPicker({
  id,
  label,
  value,
  options,
  onValueChange,
  disabled,
}: LessonSelectProps & { id: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => String(option.value) === String(value));

  function show() {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    panel.showModal();
    setOpen(true);
    panel.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
  }

  function close() {
    dialog.current?.close();
  }

  return (
    <>
      <span className="lesson-select">
        <button
          ref={trigger}
          id={id}
          type="button"
          className="lesson-select-control lesson-select-trigger"
          aria-labelledby={id + "-label"}
          aria-describedby={id + "-value"}
          aria-haspopup="dialog"
          aria-controls={id + "-picker"}
          aria-expanded={open}
          disabled={disabled}
          onClick={show}
        >
          <span id={id + "-value"}>{selected?.label ?? String(value)}</span>
        </button>
      </span>
      <dialog
        ref={dialog}
        id={id + "-picker"}
        className="lesson-touch-picker"
        aria-labelledby={id + "-picker-title"}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          ) {
            close();
          }
        }}
      >
        <div className="lesson-touch-picker-header">
          <span id={id + "-picker-title"}>{label}</span>
          <button type="button" aria-label="Close options" onClick={close}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="lesson-touch-picker-options">
          {options.map((option) => {
            const active = String(option.value) === String(value);
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (!active) onValueChange(String(option.value));
                  close();
                }}
              >
                <span>{option.label}</span>
                {active && <Check size={16} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </dialog>
    </>
  );
}
