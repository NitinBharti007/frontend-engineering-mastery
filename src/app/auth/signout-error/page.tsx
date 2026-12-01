import type { Metadata } from "next";
import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { AuthMessage } from "@/components/auth/auth-layout";

export const metadata: Metadata = {
  title: "Sign out unavailable",
  robots: { index: false, follow: false },
};

export default function SignoutErrorPage() {
  return (
    <AuthMessage
      breadcrumb="Session"
      title="Sign out could not be completed."
      description="Your session may still be active. Retry before leaving a shared device."
      kind="warning"
    >
      <form action={signOut}>
        <Button type="submit">Retry sign out</Button>
      </form>
    </AuthMessage>
  );
}
