"use client";

import { useState } from "react";

type Step = "identity" | "details" | "review";
type Draft = { name: string; email: string; plan: "individual" | "team"; seats: number };
const initial: Draft = { name: "", email: "", plan: "individual", seats: 1 };

export function ComplexFormsLab() {
  const [draft, setDraft] = useState<Draft>(initial);
  const [saved, setSaved] = useState<Draft>(initial);
  const [step, setStep] = useState<Step>("identity");
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState("Draft is only in local React state.");
  const [serverReject, setServerReject] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  function validate(current: Step): boolean {
    const next: string[] = [];
    if (current === "identity") {
      if (!draft.name.trim()) next.push("Name is required.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email))
        next.push("Enter a valid email address.");
    }
    if (current === "details" && draft.plan === "team" && (draft.seats < 2 || draft.seats > 20)) {
      next.push("Team seats must be between 2 and 20.");
    }
    setErrors(next);
    return next.length === 0;
  }

  function next() {
    if (!validate(step)) return;
    setStep(step === "identity" ? "details" : "review");
    setStatus("Step validated. No request has been sent.");
  }

  function save() {
    setSaved({ ...draft });
    setStatus(
      "Draft saved in this demo session. A production app would send a versioned save request.",
    );
  }

  function submit() {
    if (!validate("identity") || !validate("details")) {
      setStatus("Submission blocked: correct the invalid fields.");
      return;
    }
    if (serverReject) {
      setErrors(["Server rejected the request: this email is already registered."]);
      setStatus("Server validation failed. Keep the draft so the user can correct it.");
      return;
    }
    setErrors([]);
    setSubmitted(true);
    setStatus("Demo server accepted the request. In production, wait for the real API response.");
  }

  return (
    <section className="core-panel mdx-interaction web-lab" aria-label="Multi-step workflow lab">
      <h3>Interactive lab: workspace registration</h3>
      <p>
        Try invalid input, switch to a team plan, save a draft, then simulate a server rejection.
      </p>
      <p>
        Step:{" "}
        <strong>
          {step === "identity" ? "1 — Identity" : step === "details" ? "2 — Plan" : "3 — Review"}
        </strong>
      </p>
      {step === "identity" && (
        <div>
          <label htmlFor="workflow-name">Full name</label>
          <input
            id="workflow-name"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
          <label htmlFor="workflow-email">Email</label>
          <input
            id="workflow-email"
            type="email"
            value={draft.email}
            onChange={(e) => setDraft({ ...draft, email: e.target.value })}
          />
        </div>
      )}
      {step === "details" && (
        <div>
          <label htmlFor="workflow-plan">Plan</label>
          <select
            id="workflow-plan"
            value={draft.plan}
            onChange={(e) =>
              setDraft({
                ...draft,
                plan: e.target.value as Draft["plan"],
                seats: e.target.value === "individual" ? 1 : 2,
              })
            }
          >
            <option value="individual">Individual</option>
            <option value="team">Team</option>
          </select>
          {draft.plan === "team" && (
            <div>
              <label htmlFor="workflow-seats">Team seats (2–20)</label>
              <input
                id="workflow-seats"
                type="number"
                min={2}
                max={20}
                value={draft.seats}
                onChange={(e) => setDraft({ ...draft, seats: Number(e.target.value) })}
              />
            </div>
          )}
        </div>
      )}
      {step === "review" && (
        <div>
          <p>Name: {draft.name}</p>
          <p>Email: {draft.email}</p>
          <p>
            Plan: {draft.plan}
            {draft.plan === "team" ? ` — ${draft.seats} seats` : ""}
          </p>
          <label htmlFor="workflow-reject">
            <input
              id="workflow-reject"
              type="checkbox"
              checked={serverReject}
              onChange={(e) => setServerReject(e.target.checked)}
            />
            Simulate server rejection
          </label>
        </div>
      )}
      {errors.length > 0 && (
        <div role="alert">
          <strong>Fix these issues:</strong>
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}
      <div>
        {step !== "identity" && (
          <button
            className="fem-action"
            type="button"
            onClick={() => {
              setErrors([]);
              setStep(step === "review" ? "details" : "identity");
            }}
          >
            Back
          </button>
        )}
        {step !== "review" && (
          <button className="fem-action" type="button" onClick={next}>
            Continue
          </button>
        )}
        <button className="fem-action" type="button" onClick={save}>
          Save draft
        </button>
        {step === "review" && (
          <button className="fem-action" type="button" onClick={submit}>
            Submit request
          </button>
        )}
        <button
          className="fem-action"
          type="button"
          onClick={() => {
            setDraft(initial);
            setSaved(initial);
            setStep("identity");
            setErrors([]);
            setSubmitted(false);
            setStatus("Workflow reset.");
          }}
        >
          Reset
        </button>
      </div>
      <p>
        Unsaved changes: <strong>{dirty ? "Yes" : "No"}</strong>
      </p>
      <p role="status">
        {submitted ? "Completed. " : ""}
        {status}
      </p>
    </section>
  );
}
