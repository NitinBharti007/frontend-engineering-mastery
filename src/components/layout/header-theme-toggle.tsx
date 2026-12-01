"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const options = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
] as const;

export function HeaderThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const details = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const SelectedIcon = mounted
    ? (options.find((item) => item.value === theme)?.Icon ?? Monitor)
    : Monitor;

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !details.current?.contains(event.target)) {
        if (details.current) details.current.open = false;
      }
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  function close() {
    if (details.current) details.current.open = false;
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <details
      ref={details}
      className="fem-appearance"
      onKeyDown={(event) => {
        if (event.key === "Escape" && details.current?.open) {
          event.preventDefault();
          close();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
    >
      <summary ref={trigger} className="fem-icon-button" aria-label="Appearance" title="Appearance">
        <SelectedIcon aria-hidden="true" />
      </summary>
      <div className="fem-appearance-panel" role="group" aria-label="Choose appearance">
        {options.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            disabled={!mounted}
            aria-pressed={mounted && theme === value}
            onClick={() => {
              setTheme(value);
              close();
            }}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
            {mounted && theme === value && <Check size={14} aria-hidden="true" />}
          </button>
        ))}
      </div>
    </details>
  );
}
