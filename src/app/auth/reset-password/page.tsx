import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { recoveryAuth } from "@/lib/supabase/recovery";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

async function ResetContent() {
  if (!(await recoveryAuth())) redirect("/auth/link-error");
  return (
    <div className="auth-layout">
      <section className="auth-intro">
        <p className="eyebrow !text-primary">Account recovery</p>
        <h1>Choose a new password.</h1>
        <p>
          Your email link has been verified. Use a strong, unique password with at least 12
          characters.
        </p>
      </section>
      <section className="core-panel auth-card">
        <h2>Set a new password</h2>
        <ResetPasswordForm />
      </section>
    </div>
  );
}

export default function ResetPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="core-panel core-pad">
          Checking your recovery session…
        </p>
      }
    >
      <ResetContent />
    </Suspense>
  );
}
