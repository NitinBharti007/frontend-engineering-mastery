"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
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
          required
          maxLength={254}
        />
      </label>
      {password && (
        <label>
          Password
          <Input
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={mode === "login" ? 1 : 12}
            maxLength={128}
          />
        </label>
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

function Flow({ initial }: { initial: AuthMode }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});
  const mode = state.mode ?? initial;
  const waiting = Boolean(state.notice && (mode === "resend" || mode === "forgot"));
  return (
    <>
      <h2>{waiting ? "Check your email" : titles[mode]}</h2>
      {state.notice && (
        <p role="status" className="auth-notice">
          {state.notice}
        </p>
      )}
      {(mode === "forgot" || mode === "resend") && (
        <p className="core-small core-muted">
          Open the newest email link in the same browser and at the same site address. Check spam if
          it does not arrive. Sending limits apply.
        </p>
      )}
      <form action={action} className="auth-form">
        <Fields key={mode} mode={mode} email={state.email ?? ""} />
        {state.error && (
          <p role="alert" className="auth-error">
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending
            ? "Working…"
            : mode === "forgot"
              ? "Send reset link"
              : mode === "resend"
                ? "Resend confirmation link"
                : titles[mode]}
        </Button>
      </form>
    </>
  );
}

export function AuthForm() {
  const [mode, setMode] = useState<AuthMode>("login");
  return (
    <section className="core-panel auth-card">
      <Flow key={mode} initial={mode} />
      <nav className="auth-links" aria-label="Authentication options">
        <button type="button" onClick={() => setMode("login")}>
          Sign in
        </button>
        <button type="button" onClick={() => setMode("register")}>
          Register
        </button>
        <button type="button" onClick={() => setMode("resend")}>
          Resend confirmation
        </button>
        <button type="button" onClick={() => setMode("forgot")}>
          Forgot password?
        </button>
      </nav>
      <Link href="/learn" className="text-sm text-primary">
        Continue as guest →
      </Link>
    </section>
  );
}
