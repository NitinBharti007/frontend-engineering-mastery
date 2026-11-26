import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Email link unavailable",
  robots: { index: false, follow: false },
};

export default function LinkErrorPage() {
  return (
    <section className="core-panel auth-card max-w-lg mx-auto">
      <h1 className="text-2xl font-semibold">This email link could not be used.</h1>
      <p>
        It may be expired, already used, or opened in a different browser. If you have confirmed
        your email, try signing in. Otherwise request a new confirmation or password reset link and
        open it in the browser that requested it.
      </p>
      <Link href="/auth" prefetch={false} className="fem-action fem-action-primary">
        Return to sign in
      </Link>
      <Link href="/learn" className="text-sm text-primary">
        Continue as guest →
      </Link>
    </section>
  );
}
