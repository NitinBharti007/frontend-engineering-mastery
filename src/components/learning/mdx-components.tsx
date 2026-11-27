import type { ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import { KnowledgeCheck, PredictOutput, RequestJourney, StepVisualizer } from "./mdx-interactions";
import { CodePlayground } from "./code-playground";
import { CopyablePre } from "./copyable-pre";
import { PracticeChallenge } from "./coding-challenge";
import { DnsResolutionLab, PacketJourneyLab, UrlExplorer } from "./web-fundamentals-labs";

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
  PacketJourneyLab,
  UrlExplorer,
  DnsResolutionLab,
  StepVisualizer,
  PredictOutput,
  CodePlayground,
  PracticeChallenge,
  pre: CopyablePre,
  KnowledgeCheck,
  table: ({ children, ...props }) => (
    <div className="mdx-table-scroll" role="region" aria-label="Comparison table" tabIndex={0}>
      <table {...props}>{children}</table>
    </div>
  ),
};
