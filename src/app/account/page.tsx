import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { serverAuth } from "@/lib/supabase/server";
import { AuthLayout } from "@/components/auth/auth-layout";
import { AccountSyncPanel } from "@/components/learning/learning-sync-status";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

async function AccountContent() {
  const client = await serverAuth();
  if (!client) redirect("/auth");
  const { data, error } = await client.auth.getUser();
  if (error || !data.user?.email_confirmed_at) redirect("/auth");

  return (
    <AuthLayout title="My account" account>
      <header className="auth-intro">
        <h1>My account</h1>
        <p>Manage your account and learning progress across devices.</p>
      </header>
      <section className="auth-account-section" aria-labelledby="account-details-title">
        <h2 id="account-details-title">Account details</h2>
        <dl className="auth-details">
          <div>
            <dt>Email address</dt>
            <dd>{data.user.email ?? "Not provided"}</dd>
          </div>
          <div>
            <dt>Email verification</dt>
            <dd className="auth-verified">
              <Check size={15} aria-hidden="true" />
              Verified
            </dd>
          </div>
        </dl>
      </section>
      <AccountSyncPanel />
    </AuthLayout>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <AuthLayout title="My account" account>
          <p role="status" className="auth-loading">
            Checking your account…
          </p>
        </AuthLayout>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
