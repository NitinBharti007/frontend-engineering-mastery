import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { authConfig, authSiteOrigin } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function AuthPage() {
  return (
    <div className="auth-layout">
      <section className="auth-intro">
        <p className="eyebrow !text-primary">Your learning workspace</p>
        <h1>Learn at your pace.</h1>
        <p>
          An account prepares your workspace for future cloud synchronization. The handbook and
          local learning tools remain free to explore without signing in.
        </p>
      </section>
      {authConfig() && authSiteOrigin() ? (
        <AuthForm />
      ) : (
        <section className="core-panel auth-card">
          <h2>Accounts not configured</h2>
          <p>
            Set the Supabase environment variables to enable sign-in. Guest learning is available.
          </p>
          <Link href="/learn" className="fem-action fem-action-primary">
            Continue as guest
          </Link>
        </section>
      )}
    </div>
  );
}
