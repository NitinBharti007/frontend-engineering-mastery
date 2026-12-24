"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useRef, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function HeaderThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const switching = useRef(false);
  const isDark = mounted && resolvedTheme === "dark";

  async function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    if (!mounted || switching.current) return;
    switching.current = true;
    // Read the actual rendered theme, not a potentially stale React snapshot.
    const fromDark = document.documentElement.classList.contains("dark");
    const nextTheme = fromDark ? "light" : "dark";
    const rect = event.currentTarget.getBoundingClientRect();
    // The view-transition snapshot uses viewport coordinates. Anchor its circle
    // to the actual button center, including on scrolled/mobile layouts.
    const x = Math.max(0, Math.min(window.innerWidth, rect.left + rect.width / 2));
    const y = Math.max(0, Math.min(window.innerHeight, rect.top + rect.height / 2));
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const supportsTransition = typeof document.startViewTransition === "function";

    if (reduceMotion || !supportsTransition) {
      setTheme(nextTheme);
      switching.current = false;
      return;
    }

    // Dark expands outward; on return, the old dark layer collapses inward.
    root.style.setProperty("--theme-reveal-x", `${x}px`);
    root.style.setProperty("--theme-reveal-y", `${y}px`);
    root.style.setProperty("--theme-reveal-radius", `${radius}px`);
    root.classList.add("theme-reveal-active");
    root.classList.toggle("theme-reveal-reverse", fromDark);
    try {
      const transition = document.startViewTransition(() => {
        flushSync(() => setTheme(nextTheme));
      });
      await transition.ready;
      const animation = root.animate(
        {
          clipPath: fromDark
            ? [`circle(${radius}px at ${x}px ${y}px)`, `circle(0px at ${x}px ${y}px)`]
            : [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
        },
        {
          duration: 850,
          fill: "forwards",
          easing: "cubic-bezier(0.45, 0, 0.55, 1)",
          pseudoElement: fromDark ? "::view-transition-old(root)" : "::view-transition-new(root)",
        },
      );
      // Keep the final clipping frame until the view-transition snapshots disappear.
      // Without fill: forwards, the outgoing dark snapshot briefly returns to full size.
      await animation.finished;
      await transition.finished;
    } catch {
      // A cancelled view transition should not prevent a future theme change.
    } finally {
      root.classList.remove("theme-reveal-active", "theme-reveal-reverse");
      root.style.removeProperty("--theme-reveal-x");
      root.style.removeProperty("--theme-reveal-y");
      root.style.removeProperty("--theme-reveal-radius");
      switching.current = false;
    }
  }

  return (
    <button
      type="button"
      className="fem-icon-button"
      aria-label={mounted ? `Switch to ${isDark ? "light" : "dark"} theme` : "Toggle theme"}
      title={mounted ? `Switch to ${isDark ? "light" : "dark"} theme` : "Toggle theme"}
      aria-pressed={isDark}
      disabled={!mounted}
      onClick={toggleTheme}
    >
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}
