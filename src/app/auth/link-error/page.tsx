import type { Metadata } from "next";
import Link from "next/link";
import { AuthMessage } from "@/components/auth/auth-layout";

export const metadata: Metadata = {
  title: "Email link unavailable",
  robots: { index: false, follow: false },
};

export default function LinkErrorPage() {
  return (
    <AuthMessage
      breadcrumb="Email link"
      title="This email link could not be used."
      description="It may be expired, already used, or opened in a different browser. If you have confirmed your email, try signing in. Otherwise request a new link and open it in the browser that requested it."
      kind="warning"
    >
      <Link href="/auth" prefetch={false} className="fem-action fem-action-primary">
        Return to sign in
      </Link>
      <Link href="/learn" className="auth-text-link">
        Continue as guest →
      </Link>
    </AuthMessage>
  );
}
