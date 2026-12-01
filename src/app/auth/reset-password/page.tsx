import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { recoveryAuth } from "@/lib/supabase/recovery";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

async function ResetContent() {
  if (!(await recoveryAuth())) redirect("/auth/link-error");
  return (
    <AuthLayout title="Recovery">
      <section className="auth-card" aria-labelledby="auth-reset-title">
        <header className="auth-intro">
          <h1 id="auth-reset-title">Set a new password</h1>
          <p>Your recovery link has been verified. Choose a strong, unique password.</p>
        </header>
        <ResetPasswordForm />
      </section>
    </AuthLayout>
  );
}

export default function ResetPage() {
  return (
    <Suspense
      fallback={
        <AuthLayout title="Recovery">
          <p role="status" className="auth-loading">
            Checking your recovery session…
          </p>
        </AuthLayout>
      }
    >
      <ResetContent />
    </Suspense>
  );
}
