import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { serverAuth } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

async function AccountContent() {
  const client = await serverAuth();
  if (!client) redirect("/auth");
  const { data, error } = await client.auth.getUser();
  if (error || !data.user?.email_confirmed_at) redirect("/auth");
  return (
    <div className="auth-layout">
      <section className="auth-intro">
        <p className="eyebrow !text-primary">Account / Identity</p>
        <h1>My account</h1>
        <p>Your verified Supabase identity is separate from the learning history on this device.</p>
      </section>
      <section className="core-panel auth-card">
        <h2>Account details</h2>
        <dl className="auth-details">
          <dt>Email</dt>
          <dd>{data.user.email ?? "Not provided"}</dd>
          <dt>Email verification</dt>
          <dd>{data.user.email_confirmed_at ? "Verified" : "Pending"}</dd>
        </dl>
        <p className="core-small core-muted">
          Cloud progress synchronization is planned for the next milestone. Local progress is not
          linked to your account yet; avoid sharing a browser profile if privacy matters.
        </p>
        <Link href="/dashboard" className="fem-action">
          Open learning progress
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
      </section>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="core-panel core-pad">
          Checking your account…
        </p>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
