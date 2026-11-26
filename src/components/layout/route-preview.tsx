import Link from "next/link";
import type { ReactNode } from "react";

export function RoutePreview({
  title,
  eyebrow,
  heading,
  description,
  children,
}: {
  title: string;
  eyebrow: string;
  heading: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <>
      <div className="fem-breadcrumb">
        <Link href="/">Handbook</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </div>
      <p className="eyebrow !text-primary">{eyebrow}</p>
      <h1 className="editorial-heading mb-3 mt-2">{heading}</h1>
      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
      <section className="rounded-lg border border-border bg-card p-5 sm:p-7">
        <p className="eyebrow">Coming in the next milestone</p>
        {children}
        <p className="mt-4 text-sm text-muted-foreground">
          This route is connected to the application shell. Its complete approved interface and
          learning functionality will be implemented in Milestone 4 and the subsequent content
          milestones.
        </p>
        <Link
          href="/roadmap"
          className="mt-5 inline-block text-sm font-semibold text-primary hover:underline"
        >
          View learning roadmap →
        </Link>
      </section>
    </>
  );
}
