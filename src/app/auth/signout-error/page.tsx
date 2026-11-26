import type { Metadata } from "next";
import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sign out unavailable",
  robots: { index: false, follow: false },
};

export default function SignoutErrorPage() {
  return (
    <section className="core-panel auth-card max-w-lg mx-auto">
      <h1 className="text-2xl font-semibold">Sign out could not be completed.</h1>
      <p>Your session may still be active. Retry before leaving a shared device.</p>
      <form action={signOut}>
        <Button type="submit">Retry sign out</Button>
      </form>
    </section>
  );
}
