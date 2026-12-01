import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthLayout } from "@/components/auth/auth-layout";
import { authConfig, authSiteOrigin } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function AuthPage() {
  return (
    <AuthLayout title="Access">
      {authConfig() && authSiteOrigin() ? (
        <AuthForm />
      ) : (
        <section className="auth-card" aria-labelledby="auth-unavailable-title">
          <header className="auth-intro">
            <h1 id="auth-unavailable-title">Accounts not configured</h1>
            <p>
              Account access is unavailable. You can still read the handbook and save your learning
              progress on this device.
            </p>
          </header>
          <Link href="/learn" className="fem-action fem-action-primary auth-primary-link">
            Continue as guest
          </Link>
        </section>
      )}
    </AuthLayout>
  );
}
