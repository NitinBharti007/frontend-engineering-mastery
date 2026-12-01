import { CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/learning/core-ui";

export function AuthLayout({
  title,
  children,
  account = false,
}: {
  title: string;
  children: ReactNode;
  account?: boolean;
}) {
  return (
    <div className={account ? "auth-layout auth-account" : "auth-layout"}>
      <Breadcrumb area="Account" title={title} />
      {children}
    </div>
  );
}

const icons = { success: CircleCheck, warning: TriangleAlert, info: Info };

export function AuthMessage({
  breadcrumb,
  title,
  description,
  kind = "info",
  children,
}: {
  breadcrumb: string;
  title: string;
  description: string;
  kind?: keyof typeof icons;
  children: ReactNode;
}) {
  const Icon = icons[kind];
  return (
    <AuthLayout title={breadcrumb}>
      <section className="auth-message" aria-labelledby="auth-message-title" data-kind={kind}>
        <Icon size={24} strokeWidth={1.7} aria-hidden="true" />
        <header className="auth-intro">
          <h1 id="auth-message-title">{title}</h1>
          <p>{description}</p>
        </header>
        <div className="auth-message-actions">{children}</div>
      </section>
    </AuthLayout>
  );
}
