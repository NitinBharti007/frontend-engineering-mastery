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
  confirm: "Confirm your email",
  forgot: "Reset your password",
  recover: "Set a new password",
};

function Fields({ mode, email }: { mode: AuthMode; email: string }) {
  const password = ["login", "register", "recover"].includes(mode);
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
      {(mode === "confirm" || mode === "recover") && (
        <label>
          Verification code
          <Input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
          />
        </label>
      )}
      {password && (
        <label>
          {mode === "recover" ? "New password" : "Password"}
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
      {(mode === "register" || mode === "recover") && (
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
  return (
    <>
      <h2>{titles[mode]}</h2>
      <form action={action} className="auth-form">
        <Fields key={mode} mode={mode} email={state.email ?? ""} />
        {state.notice && (
          <p role="status" className="auth-notice">
            {state.notice}
          </p>
        )}
        {state.error && (
          <p role="alert" className="auth-error">
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Working…" : titles[mode]}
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
        <button type="button" onClick={() => setMode("confirm")}>
          Confirm email
        </button>
        <button type="button" onClick={() => setMode("forgot")}>
          Forgot password?
        </button>
        <button type="button" onClick={() => setMode("recover")}>
          Enter recovery code
        </button>
      </nav>
      <Link href="/learn" className="text-sm text-primary">
        Continue as guest →
      </Link>
    </section>
  );
}
