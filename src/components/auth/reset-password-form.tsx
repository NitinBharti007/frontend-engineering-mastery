"use client";

import { useActionState } from "react";
import { resetPassword } from "@/app/auth/actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { AuthState } from "@/lib/auth-model";

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(resetPassword, {});
  return (
    <form action={action} className="auth-form">
      <label>
        New password
        <Input
          name="password"
          type="password"
          autoComplete="new-password"
          aria-describedby="recovery-password-hint"
          minLength={12}
          maxLength={128}
          required
        />
      </label>
      <p id="recovery-password-hint" className="auth-field-hint">
        Use at least 12 characters.
      </p>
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
      {state.error && (
        <p role="alert" className="auth-error">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
