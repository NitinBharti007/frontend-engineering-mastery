"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;
const options = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
] as const;

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  // The server cannot read localStorage or the system color preference.
  const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  return (
    <div
      className="inline-flex min-w-0 flex-wrap items-center gap-1 rounded-md border border-border bg-panel p-1"
      role="group"
      aria-label="Appearance"
    >
      {options.map(({ value, label, Icon }) => {
        const selected = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            disabled={!mounted}
            onClick={() => setTheme(value)}
            className={cn(
              "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm px-2.5 text-xs font-semibold transition-colors",
              selected
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            <Icon size={15} aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
