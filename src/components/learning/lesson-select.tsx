"use client";

import { useId, type ComponentProps } from "react";

type LessonSelectProps = Omit<ComponentProps<"select">, "className" | "multiple" | "size"> & {
  label: string;
};

/** Keep each visible label separate from the native select and its options. */
export function LessonSelect({ children, id, label, ...props }: LessonSelectProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;

  return (
    <div className="lesson-field">
      <label htmlFor={controlId}>{label}</label>
      <span className="lesson-select">
        <select {...props} id={controlId} className="lesson-select-control">
          {children}
        </select>
      </span>
    </div>
  );
}
