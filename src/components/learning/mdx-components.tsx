import type { ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import { KnowledgeCheck, RequestJourney } from "./mdx-interactions";

function Note({ children, title = "Engineering note" }: { children: ReactNode; title?: string }) {
  return (
    <aside className="core-note mdx-note">
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  );
}

export const handbookComponents: MDXComponents = {
  Note,
  RequestJourney,
  KnowledgeCheck,
  table: ({ children, ...props }) => (
    <div className="mdx-table-scroll" role="region" aria-label="Comparison table" tabIndex={0}>
      <table {...props}>{children}</table>
    </div>
  ),
};
