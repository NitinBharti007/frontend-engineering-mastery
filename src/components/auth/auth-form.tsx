"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, Mail } from "lucide-react";
import { authenticate } from "@/app/auth/actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { AuthMode, AuthState } from "@/lib/auth-model";

const titles: Record<AuthMode, string> = {
  login: "Sign in",
  register: "Create an account",
  resend: "Resend confirmation",
  forgot: "Reset your password",
};

const descriptions: Record<AuthMode, string> = {
  login: "Sync your learning progress across devices, or continue learning as a guest.",
  register: "Create an account to keep your completed lessons and practice progress in sync.",
  resend: "Request a new email confirmation link to verify your account.",
  forgot: "Enter your email address to request a password reset link.",
};

const options = [
  { mode: "login", label: "Sign in" },
  { mode: "register", label: "Create an account" },
  { mode: "forgot", label: "Forgot password?" },
  { mode: "resend", label: "Resend confirmation" },
] as const;

function Fields({ mode, email }: { mode: AuthMode; email: string }) {
  const password = mode === "login" || mode === "register";
  return (
    <>
      <input type="hidden" name="mode" value={mode} />
      <label>
        Email address
        <Input
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={email}
          placeholder="you@example.com"
          required
          maxLength={254}
        />
      </label>
      {password && (
        <div className="auth-field">
          <label>
            Password
            <Input
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              aria-describedby={mode === "register" ? "auth-password-hint" : undefined}
              required
              minLength={mode === "login" ? 1 : 12}
              maxLength={128}
            />
          </label>
          {mode === "register" && (
            <p id="auth-password-hint" className="auth-field-hint">
              Use at least 12 characters.
            </p>
          )}
        </div>
      )}
      {mode === "register" && (
        <label>
          Confirm password
          <Input
            name="confirmation"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
        </label>
      )}
    </>
  );
}

function Flow({
  initial,
  focusHeading,
  onChangeMode,
}: {
  initial: AuthMode;
  focusHeading: boolean;
  onChangeMode: (mode: AuthMode) => void;
}) {
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});
  const mode = state.mode ?? initial;
  const waiting = Boolean(state.notice && (mode === "resend" || mode === "forgot"));
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusHeading) heading.current?.focus({ preventScroll: true });
  }, [focusHeading]);

  return (
    <section className="auth-card" aria-labelledby="auth-title">
      <header className="auth-intro">
        <h1 id="auth-title" ref={heading} tabIndex={-1}>
          {waiting ? "Check your email" : titles[mode]}
        </h1>
        <p>{waiting ? "Follow the instructions in the email to continue." : descriptions[mode]}</p>
      </header>
      {state.notice && (
        <div role="status" className="auth-notice">
          <Mail size={18} aria-hidden="true" />
          <span>{state.notice}</span>
        </div>
      )}
      {(mode === "forgot" || mode === "resend") && (
        <p className="auth-field-hint">
          Open the newest email link in the same browser and at the same site address. Check spam if
          it does not arrive. Sending limits apply.
        </p>
      )}
      <form action={action} className="auth-form">
        <Fields key={mode} mode={mode} email={state.email ?? ""} />
        {state.error && (
          <div role="alert" className="auth-error">
            <CircleAlert size={18} aria-hidden="true" />
            <span>{state.error}</span>
          </div>
        )}
        <Button type="submit" disabled={pending}>
          {pending
            ? "Working…"
            : mode === "forgot"
              ? "Send reset link"
              : mode === "resend"
                ? "Resend confirmation link"
                : titles[mode]}
          {!pending && <ArrowRight size={16} aria-hidden="true" />}
        </Button>
      </form>
      <nav className="auth-links" aria-label="Authentication options">
        {options
          .filter((option) => option.mode !== mode)
          .map((option) => (
            <button
              key={option.mode}
              type="button"
              disabled={pending}
              onClick={() => onChangeMode(option.mode)}
            >
              {option.label}
            </button>
          ))}
      </nav>
      <Link href="/learn" className="auth-guest-link">
        Continue as guest <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function AuthForm() {
  const [selection, setSelection] = useState({ mode: "login" as AuthMode, revision: 0 });

  return (
    <Flow
      key={selection.revision}
      initial={selection.mode}
      focusHeading={selection.revision > 0}
      onChangeMode={(mode) =>
        setSelection((previous) => ({ mode, revision: previous.revision + 1 }))
      }
    />
  );
}
