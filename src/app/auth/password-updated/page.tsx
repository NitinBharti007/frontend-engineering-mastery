import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { AuthMessage } from "@/components/auth/auth-layout";

export const metadata: Metadata = {
  title: "Password updated",
  robots: { index: false, follow: false },
};

export default function PasswordUpdatedPage() {
  return (
    <AuthMessage
      breadcrumb="Recovery"
      title="Password updated"
      description="Sign in with your new password. If your previous session is still active, sign out before continuing."
    >
      <Link href="/auth" prefetch={false} className="fem-action fem-action-primary">
        Return to sign in
      </Link>
      <form action={signOut}>
        <Button variant="secondary" type="submit">
          Sign out
        </Button>
      </form>
    </AuthMessage>
  );
}
