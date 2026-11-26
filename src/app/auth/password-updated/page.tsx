import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Password updated",
  robots: { index: false, follow: false },
};

export default function PasswordUpdatedPage() {
  return (
    <section className="core-panel auth-card max-w-lg mx-auto">
      <h1 className="text-2xl font-semibold">Password updated</h1>
      <p>
        Sign in with your new password. If your previous session is still active, sign out before
        continuing.
      </p>
      <Link href="/auth" prefetch={false} className="fem-action fem-action-primary">
        Return to sign in
      </Link>
      <form action={signOut}>
        <Button variant="secondary" type="submit">
          Sign out
        </Button>
      </form>
    </section>
  );
}
