"use client";

import { useState, type ReactNode } from "react";
import {
  accessDecision,
  cookieDecision,
  identityTrace,
  outboundDecision,
  privacyDecision,
  protectionDecision,
  protectionExamples,
  requestDecision,
  sessionTransition,
  type Action,
  type BrowserProtection,
  type CookieContext,
  type CookiePolicy,
  type Destination,
  type IdentityCase,
  type RequestOrigin,
  type Role,
  type SessionEvent,
  type SessionState,
  type Workspace,
} from "@/lib/security-lab";
import { StoryBeat } from "./learning-story";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";

function Workshop({
  label,
  title,
  instructions,
  quote,
  children,
}: {
  label: string;
  title: string;
  instructions: string;
  quote: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={label}>
      <div className="story-mission">
        <span className="eyebrow">Security · Local guided experiment</span>
        <strong>{title}</strong>
        <p>{instructions}</p>
      </div>
      <StoryBeat person="asha" pose="think" quote={quote} />
      {children}
      <p>
        Fictional TaskSpace data only. No credentials, network requests or real account changes.
      </p>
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

function Switch({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      className={secondary}
      aria-pressed={value}
      onClick={() => onChange(!value)}
    >
      {label}: {value ? "on" : "off"}
    </button>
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

function Evidence({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <ol className="l10n-trace">
      {rows.map(([label, value]) => (
        <li key={label}>
          <strong>{label}</strong>
          <span className="l10n-output">{value}</span>
        </li>
      ))}
    </ol>
  );
}

function Result({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="story-insight" role="status">
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}

export function SessionLifecycleLab() {
  const [state, setState] = useState<SessionState>("guest");
  const [message, setMessage] = useState("No session. Predict what a protected request returns.");
  const events: readonly (readonly [SessionEvent, string])[] = [
    ["request", "Request task"],
    ["sign-in", "Confirm fictional sign-in"],
    ["expire", "Expire session"],
    ["refresh", "Renew using valid fixture"],
    ["sign-out", "Sign out"],
  ];
  return (
    <Workshop
      label="Session lifecycle lab"
      title="Follow the identity session across expiry and logout"
      instructions="Request a task before sign-in. Confirm sign-in and request again. Expire the session, renew it, then sign out and try renewal. Predict each response before acting."
      quote="I want my private task to disappear when I sign out, even if an old tab is still open."
    >
      <div className="story-choice-grid" role="group" aria-label="Session events">
        {events.map(([event, label]) => (
          <button
            key={event}
            type="button"
            className={secondary}
            onClick={() => {
              const next = sessionTransition(state, event);
              setState(next.state);
              setMessage(next.message);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <Evidence
        rows={[
          [
            "Browser view",
            state === "active" ? "Signed-in workspace" : "Private workspace unavailable",
          ],
          ["Server session", state],
          ["Request boundary", "Identity check before task permission check"],
        ]}
      />
      <Result title={"Session: " + state}>{message}</Result>
      <Reset
        onReset={() => {
          setState("guest");
          setMessage("No session. Predict what a protected request returns.");
        }}
      />
    </Workshop>
  );
}

export function AccessDecisionLab() {
  const [role, setRole] = useState<Role>("viewer");
  const [workspace, setWorkspace] = useState<Workspace>("alpha");
  const [action, setAction] = useState<Action>("read");
  const [entitled, setEntitled] = useState(false);
  const [flag, setFlag] = useState(true);
  const outcome = accessDecision(role, workspace, action, entitled, flag);
  return (
    <Workshop
      label="Access decision lab"
      title="Compare interface visibility with a trusted access decision"
      instructions="Start with a viewer reading Alpha. Choose Edit, then switch to Editor. Try a Beta task and Export with the feature visible but no entitlement. Turn off the feature flag and compare the simulated direct request result."
      quote="I belong to Alpha, not Beta. Seeing an export button should never grant private access."
    >
      <Choices
        label="Trusted identity role"
        choices={[
          ["guest", "Guest"],
          ["viewer", "Viewer"],
          ["editor", "Editor"],
        ]}
        value={role}
        onChange={setRole}
      />
      <Choices
        label="Requested workspace"
        choices={[
          ["alpha", "Alpha task"],
          ["beta", "Beta task"],
        ]}
        value={workspace}
        onChange={setWorkspace}
      />
      <Choices
        label="Requested action"
        choices={[
          ["read", "Read"],
          ["edit", "Edit"],
          ["export", "Export"],
        ]}
        value={action}
        onChange={setAction}
      />
      <div className="story-choice-grid">
        <Switch label="Export entitlement" value={entitled} onChange={setEntitled} />
        <Switch label="Export feature flag" value={flag} onChange={setFlag} />
      </div>
      <Evidence
        rows={[
          [
            "Interface",
            outcome.visible
              ? "Action presented by rollout policy"
              : "Action hidden by rollout policy",
          ],
          ["Trusted membership", "Alpha only"],
          ["Direct fictional request", action + " " + workspace + "/tasks/t-1"],
        ]}
      />
      <Result title={"HTTP " + outcome.status}>{outcome.reason}</Result>
      <Reset
        onReset={() => {
          setRole("viewer");
          setWorkspace("alpha");
          setAction("read");
          setEntitled(false);
          setFlag(true);
        }}
      />
    </Workshop>
  );
}

export function IdentityFlowLab() {
  const [scenario, setScenario] = useState<IdentityCase>("valid");
  const [step, setStep] = useState(0);
  const trace = identityTrace(scenario);
  const current = trace[step];
  return (
    <Workshop
      label="Identity flow lab"
      title="Track a one-time code, transaction state and verifier"
      instructions="Predict which check stops a mismatched callback. Advance one step at a time, then switch to the wrong-state and wrong-verifier cases. The code and verifier names are fictional labels, not usable credentials."
      quote="I want the sign-in response to belong to the exact transaction I started."
    >
      <Choices
        label="Identity flow scenario"
        choices={[
          ["valid", "Valid flow"],
          ["state-mismatch", "Wrong callback state"],
          ["verifier-mismatch", "Wrong verifier"],
        ]}
        value={scenario}
        onChange={(value) => {
          setScenario(value);
          setStep(0);
        }}
      />
      <Evidence
        rows={[
          ["Step", String(step + 1) + " of " + trace.length],
          ["Direction or local actor", current.actor],
          ["Message or result", current.value],
        ]}
      />
      <Result title={current.value}>{current.reason}</Result>
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          Previous step
        </button>
        <button
          type="button"
          className={primary}
          disabled={step === trace.length - 1}
          onClick={() => setStep(step + 1)}
        >
          Next step
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            setScenario("valid");
            setStep(0);
          }}
        >
          Reset
        </button>
      </div>
    </Workshop>
  );
}

export function CookieBoundaryLab() {
  const [context, setContext] = useState<CookieContext>("same-site");
  const [policy, setPolicy] = useState<CookiePolicy>("lax");
  const [secure, setSecure] = useState(true);
  const [httpOnly, setHttpOnly] = useState(true);
  const result = cookieDecision(context, policy, secure, httpOnly);
  return (
    <Workshop
      label="Cookie boundary lab"
      title="Inspect cookie acceptance, delivery and script visibility separately"
      instructions="Compare same-site request, cross-site POST, and top-level safe navigation under explicit Lax and Strict. Try None without Secure. Toggle HttpOnly; it does not control request delivery. Assume the domain and path match, no extra browser privacy restriction, and script inspection in an eligible document."
      quote="The browser can attach my session cookie without letting a script read it."
    >
      <Choices
        label="Request context"
        choices={[
          ["same-site", "Same-site HTTPS"],
          ["cross-site-post", "Cross-site POST"],
          ["cross-site-navigation", "Cross-site top-level GET"],
          ["http", "Same-site insecure HTTP"],
        ]}
        value={context}
        onChange={setContext}
      />
      <Choices
        label="SameSite attribute"
        choices={[
          ["strict", "Strict"],
          ["lax", "Lax"],
          ["none", "None"],
        ]}
        value={policy}
        onChange={setPolicy}
      />
      <div className="story-choice-grid">
        <Switch label="Secure" value={secure} onChange={setSecure} />
        <Switch label="HttpOnly" value={httpOnly} onChange={setHttpOnly} />
      </div>
      <Evidence
        rows={[
          [
            "Set-Cookie fixture",
            "SameSite=" + policy + (secure ? "; Secure" : "") + (httpOnly ? "; HttpOnly" : ""),
          ],
          ["Cookie attribute acceptance", result.accepted ? "Accepted" : "Rejected"],
          ["Request delivery", result.sent ? "Cookie attached" : "Cookie not attached"],
          [
            "Script in eligible document",
            result.readable ? "May read cookie value" : "Cannot read cookie value",
          ],
        ]}
      />
      <Result title={result.sent ? "Cookie attached" : "Cookie not attached"}>
        {result.reason}{" "}
        {httpOnly
          ? "HttpOnly controls script access, not automatic sending."
          : "Without HttpOnly, eligible scripts may read an accepted cookie."}
      </Result>
      <Reset
        onReset={() => {
          setContext("same-site");
          setPolicy("lax");
          setSecure(true);
          setHttpOnly(true);
        }}
      />
    </Workshop>
  );
}

export function RequestProtectionLab() {
  const [origin, setOrigin] = useState<RequestOrigin>("same-origin");
  const [token, setToken] = useState(true);
  const [cors, setCors] = useState(false);
  const result = requestDecision(origin, token, cors);
  return (
    <Workshop
      label="Request protection lab"
      title="Separate server action acceptance from browser response access"
      instructions="Assume a simple cookie-bearing POST has already arrived. Change its origin and anti-forgery token. Toggle whether the browser may read the cross-origin credentialed response. Predict whether a hidden response means that the request was never sent."
      quote="A request can reach a server even when a browser prevents another page reading its reply."
    >
      <Choices
        label="Request origin"
        choices={[
          ["same-origin", "Expected origin"],
          ["other-origin", "Other origin"],
        ]}
        value={origin}
        onChange={setOrigin}
      />
      <div className="story-choice-grid">
        <Switch label="Valid anti-forgery token" value={token} onChange={setToken} />
        <Switch label="Credentialed CORS allow" value={cors} onChange={setCors} />
      </div>
      <Evidence
        rows={[
          ["Browser → service", "Simple POST with cookie (assumed reached)"],
          ["Service action", result.status === 200 ? "Update accepted" : "Update denied"],
          [
            "Browser response access",
            result.readable ? "Response readable" : "Response not readable",
          ],
        ]}
      />
      <Result title={"HTTP " + result.status}>{result.reason}</Result>
      <Reset
        onReset={() => {
          setOrigin("same-origin");
          setToken(true);
          setCors(false);
        }}
      />
    </Workshop>
  );
}

export function SafeRenderingLab() {
  const [sample, setSample] = useState<"plain" | "markup">("markup");
  const input = sample === "plain" ? "Release checklist" : "<b>Release checklist</b>";
  return (
    <Workshop
      label="Safe rendering lab"
      title="Keep user-provided strings as text rather than executable markup"
      instructions="Choose the fictional task title. Predict whether the angle brackets become bold markup. Inspect the actual rendered card and compare the input string. This lab never inserts untrusted HTML."
      quote="My task title is data. It should not become page instructions."
    >
      <Choices
        label="Task title fixture"
        choices={[
          ["plain", "Plain text"],
          ["markup", "Text with angle brackets"],
        ]}
        value={sample}
        onChange={setSample}
      />
      <div className="architecture-provider-node">
        <strong>Input string</strong>
        <code className="l10n-output">{input}</code>
        <strong>Actual task card</strong>
        <p className="l10n-output" data-testid="safe-task-title">
          {input}
        </p>
      </div>
      <Result title="Rendered as text">
        {sample === "markup"
          ? "The angle brackets are visible text; React does not interpret these string contents as elements."
          : "Plain text is displayed without changing the structure of the card."}{" "}
        A raw HTML insertion boundary needs a separate vetted policy.
      </Result>
      <Reset onReset={() => setSample("markup")} />
    </Workshop>
  );
}

export function BrowserProtectionLab() {
  const [kind, setKind] = useState<BrowserProtection>("scripts");
  const [enabled, setEnabled] = useState(true);
  const result = protectionDecision(kind, enabled);
  return (
    <Workshop
      label="Browser protection lab"
      title="Match a browser protection to the exact capability it limits"
      instructions="Choose a scenario and turn the relevant policy off and on. Predict which protection rejects changed bytes, scripts, embedding, protected HTML sinks or camera access. This is a policy model, not a live security-header test."
      quote="Different browser defenses protect different boundaries; none replaces server authorization."
    >
      <Choices
        label="Protection scenario"
        choices={Object.entries(protectionExamples).map(
          ([id, value]) => [id as BrowserProtection, value.label] as const,
        )}
        value={kind}
        onChange={setKind}
      />
      <div className="story-choice-grid">
        <Switch label="Relevant policy enabled" value={enabled} onChange={setEnabled} />
      </div>
      <Evidence
        rows={[
          ["Attempt", result.request],
          ["Control", result.control],
          ["Decision", result.result],
        ]}
      />
      <Result title={enabled ? "Policy applied" : "Policy absent"}>
        {result.result} Other independent browser and server controls may still apply.
      </Result>
      <Reset
        onReset={() => {
          setKind("scripts");
          setEnabled(true);
        }}
      />
    </Workshop>
  );
}

export function OutboundBoundaryLab() {
  const [destination, setDestination] = useState<Destination>("approved");
  const [guard, setGuard] = useState(true);
  const result = outboundDecision(destination, guard);
  return (
    <Workshop
      label="Outbound boundary lab"
      title="Protect a server-side preview service from arbitrary destinations"
      instructions="Select an approved service, a non-approved destination, or a redirect to a non-approved destination. Compare the fixed allowlist and redirect check with a deliberately incomplete policy. No actual fetch occurs."
      quote="TaskSpace should fetch a preview only from its approved service, not wherever a text field points."
    >
      <Choices
        label="Destination fixture"
        choices={[
          ["approved", "Approved preview service"],
          ["unapproved", "Unapproved destination"],
          ["redirect", "Redirect outside approved list"],
        ]}
        value={destination}
        onChange={setDestination}
      />
      <div className="story-choice-grid">
        <Switch label="Destination and redirect guard" value={guard} onChange={setGuard} />
      </div>
      <Evidence
        rows={[
          ["User input", "Preview choice (fictional)"],
          [
            "Server outbound policy",
            guard ? "Fixed service allowlist; check next hop" : "No destination check",
          ],
          ["Decision", result.allowed ? "Would permit" : "Would deny"],
        ]}
      />
      <Result title={result.allowed ? "Would permit" : "Would deny"}>{result.reason}</Result>
      <Reset
        onReset={() => {
          setDestination("approved");
          setGuard(true);
        }}
      />
    </Workshop>
  );
}

export function PrivacyPayloadLab() {
  const [analytics, setAnalytics] = useState(false);
  const [minimized, setMinimized] = useState(true);
  const result = privacyDecision(analytics, minimized);
  return (
    <Workshop
      label="Privacy payload lab"
      title="Separate necessary operation data from optional telemetry"
      instructions="Start with a minimized task update and analytics off. Opt in to the illustrative optional event, then turn minimization off to compare unnecessary fields. Decide which fields actually serve each purpose. Nothing is collected."
      quote="Marking a task done should not send my full task text or session value to analytics."
    >
      <div className="story-choice-grid">
        <Switch label="Optional analytics consent" value={analytics} onChange={setAnalytics} />
        <Switch label="Minimized payload" value={minimized} onChange={setMinimized} />
      </div>
      <Evidence
        rows={[
          ["Necessary task update", result.functional.join(" · ")],
          ["Optional event", result.optional.join(" · ") || "Not included"],
          ["Unnecessary fields in hypothetical proposal", result.unnecessary.join(" · ") || "None"],
        ]}
      />
      <Result title={result.total + " proposed fields"}>
        {result.unnecessary.length
          ? "Proposed extra fields are unnecessary and must be removed; consent is not permission to collect secrets."
          : "The proposed payload uses only necessary operation fields and any chosen optional event."}{" "}
        {analytics ? "Optional event included in this fixture." : "Optional event omitted."}
      </Result>
      <Reset
        onReset={() => {
          setAnalytics(false);
          setMinimized(true);
        }}
      />
    </Workshop>
  );
}
