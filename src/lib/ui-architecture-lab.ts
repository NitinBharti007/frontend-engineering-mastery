/** Original, small fixtures for the TaskSpace component workshops. */
export type Brand = "teal" | "indigo";
export type Theme = "light" | "dark";
export type Density = "comfortable" | "compact";
export type Intent = "primary" | "secondary" | "danger";
export type ActionState = "ready" | "pending" | "disabled";
export function actionContract(intent: Intent, state: ActionState, label: string) {
  return {
    intent,
    disabled: state !== "ready",
    busy: state === "pending",
    label: state === "pending" ? "Working…" : label,
  };
}
export function semanticTokens(brand: Brand, theme: Theme) {
  const dark = theme === "dark";
  return {
    surface: dark ? "#111827" : "#f8fafc",
    text: dark ? "#f8fafc" : "#172033",
    muted: dark ? "#cbd5e1" : "#475569",
    border: dark ? "#94a3b8" : "#64748b",
    primary: brand === "teal" ? (dark ? "#99f6e4" : "#115e59") : dark ? "#c7d2fe" : "#4338ca",
    onPrimary: dark ? "#111827" : "#ffffff",
    danger: dark ? "#fecdd3" : "#9f1239",
    subtle: dark ? "#263449" : "#e2e8f0",
    focus: dark ? "#c7d2fe" : "#3730a3",
  };
}
function luminance(hex: string) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new RangeError("Expected six-digit hexadecimal color");
  const channels = [1, 3, 5].map((index) => {
    const c = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
export function contrastRatio(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export function spacingTokens(density: Density) {
  return density === "compact"
    ? { gap: 8, padding: 12, radius: 6 }
    : { gap: 16, padding: 20, radius: 10 };
}
export const containerThreshold = 420;
export type Draft = { title: string; due: string };
export type Field = keyof Draft;
export type Errors = Partial<Record<Field, string>>;
export const initialDraft: Draft = { title: "", due: "" };
export function validateDraft(draft: Draft): Errors {
  const errors: Errors = {};
  const title = draft.title.trim();
  if (!title) errors.title = "Enter a task title.";
  else if (title.length < 3) errors.title = "Use at least three characters.";
  else if (title.length > 60) errors.title = "Use no more than 60 characters.";
  if (!draft.due) errors.due = "Choose a due date.";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.due)) errors.due = "Use a valid date.";
  else {
    const parsed = new Date(draft.due + "T00:00:00Z");
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== draft.due)
      errors.due = "Use a valid date.";
  }
  return errors;
}
export type FormState = {
  draft: Draft;
  errors: Errors;
  phase: "editing" | "pending" | "saved" | "rejected";
  message: string;
};
export type FormAction =
  | { type: "edit"; field: Field; value: string }
  | { type: "submit" }
  | { type: "resolve"; accepted: boolean }
  | { type: "reset" };
export function createForm(): FormState {
  return { draft: { ...initialDraft }, errors: {}, phase: "editing", message: "Ready to edit" };
}
export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "reset":
      return createForm();
    case "edit": {
      if (state.phase === "pending") return state;
      const draft = { ...state.draft, [action.field]: action.value };
      const errors = { ...state.errors };
      delete errors[action.field];
      return { ...state, draft, errors, phase: "editing", message: "Editing task" };
    }
    case "submit": {
      if (state.phase === "pending" || state.phase === "saved") return state;
      const errors = validateDraft(state.draft);
      if (Object.keys(errors).length)
        return { ...state, errors, phase: "editing", message: "Correct the highlighted fields" };
      return { ...state, errors: {}, phase: "pending", message: "Saving · one request pending" };
    }
    case "resolve":
      if (state.phase !== "pending") return state;
      return {
        ...state,
        phase: action.accepted ? "saved" : "rejected",
        errors: action.accepted ? {} : { title: "A task with this title already exists." },
        message: action.accepted ? "Task saved" : "Server rejected title · draft preserved",
      };
  }
}
export type BoardItem = { id: string; label: string };
export const boardItems: readonly BoardItem[] = [
  { id: "design", label: "Design task card" },
  { id: "build", label: "Build task form" },
  { id: "test", label: "Test keyboard flow" },
];
export function moveItem(items: readonly BoardItem[], id: string, direction: -1 | 1) {
  const index = items.findIndex((item) => item.id === id);
  const next = index + direction;
  if (index < 0 || next < 0 || next >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[next]] = [copy[next], copy[index]];
  return copy;
}
export type ComponentContract = {
  label: string;
  element: "button" | "div";
  event: "onPress" | "onClick";
  minTarget: number;
  gap: number;
};
export const releasedContract: ComponentContract = {
  label: "Save task",
  element: "button",
  event: "onPress",
  minTarget: 44,
  gap: 8,
};
export function compareContract(candidate: ComponentContract) {
  const checks = [
    {
      label: "Accessible name",
      passed: candidate.label === releasedContract.label,
      detail: "Keep the expected action name.",
    },
    {
      label: "Native semantics",
      passed: candidate.element === releasedContract.element,
      detail: "Keep button semantics and keyboard behavior.",
    },
    {
      label: "Public event",
      passed: candidate.event === releasedContract.event,
      detail: "Keep consumer callbacks compatible.",
    },
    {
      label: "Touch target budget",
      passed: candidate.minTarget >= releasedContract.minTarget,
      detail: "Keep the local 44px minimum target policy.",
    },
    {
      label: "Visual baseline",
      passed: candidate.gap === releasedContract.gap,
      detail: "Review an intentional spacing change against the approved baseline.",
    },
  ];
  return {
    checks,
    breaking: checks.slice(0, 3).some((check) => !check.passed),
    needsReview: checks.some((check) => !check.passed),
  };
}
