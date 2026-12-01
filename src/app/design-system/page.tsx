import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb, CoreFooter } from "@/components/learning/core-ui";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const tokens = [
  ["Page", "background", "Default reading surface"],
  ["Text", "foreground", "Primary readable content"],
  ["Muted text", "muted-foreground", "Supporting information"],
  ["Surface", "card", "Subtle grouped content"],
  ["Accent", "primary", "Links and primary actions"],
  ["Success", "success", "Completed and verified states"],
  ["Warning", "warning", "Caution and recovery"],
  ["Error", "destructive", "Failures and destructive actions"],
] as const;

export default function DesignSystemPage() {
  return (
    <div className="doc-study-page">
      <Breadcrumb area="Handbook" title="Design system" />
      <header className="doc-study-header">
        <h1>Design system</h1>
        <p>
          Implementation reference for the handbook&apos;s shared theme and accessible components.
        </p>
      </header>
      <section className="doc-progress-section" aria-labelledby="theme-tokens">
        <h2 id="theme-tokens" className="text-lg font-semibold">
          Theme tokens
        </h2>
        <p className="doc-quiet-label">
          These colors use the actual active CSS variables. Change appearance in the header.
        </p>
        <dl className="doc-practice-progress">
          {tokens.map(([label, token, purpose]) => (
            <div key={token}>
              <dt className="flex min-w-0 flex-wrap items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-5 shrink-0 rounded-sm border border-border"
                  style={{ backgroundColor: "var(--" + token + ")" }}
                />
                <span>{label}</span>
                <code className="text-xs text-muted-foreground">{"--" + token}</code>
              </dt>
              <dd className="max-w-[45%] text-right shrink">{purpose}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="doc-home-section">
        <h2 className="text-lg font-semibold">Component usage</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Chapter navigation, code, callouts, exercises and controls use shared semantic tokens. See
          the actual published lessons for their implementation in context.
        </p>
        <Link href="/learn" className="doc-inline-link mt-3 text-sm">
          Browse published lessons →
        </Link>
      </section>
      <CoreFooter
        note="Maintainer reference · no sample widgets"
        href="/"
        label="Back to overview"
      />
    </div>
  );
}
