import type { ComponentProps } from "react";

/** A single-select control that keeps native keyboard, form and touch behavior. */
export function LessonSelect({
  children,
  ...props
}: Omit<ComponentProps<"select">, "className" | "multiple" | "size">) {
  return (
    <span className="lesson-select">
      <select {...props} className="lesson-select-control">
        {children}
      </select>
    </span>
  );
}
