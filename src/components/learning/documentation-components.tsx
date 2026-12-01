import {
  ArrowUpRight,
  CircleCheck,
  FileText,
  FolderClosed,
  Info,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type Content = { children: ReactNode };
type CalloutKind = "info" | "warning" | "success";

const calloutIcons = {
  info: Info,
  warning: TriangleAlert,
  success: CircleCheck,
};

export function Callout({
  title = "Engineering note",
  type = "info",
  children,
}: Content & { title?: string; type?: CalloutKind }) {
  const Icon = calloutIcons[type];
  return (
    <aside className="doc-callout mdx-note" data-kind={type} aria-label={title}>
      <Icon size={18} aria-hidden="true" />
      <div className="doc-callout-content">
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </aside>
  );
}

export function Accordions({ children }: Content) {
  return <div className="doc-accordions">{children}</div>;
}

export function Accordion({
  title,
  children,
  defaultOpen = false,
}: Content & { title: string; defaultOpen?: boolean }) {
  return (
    <details className="doc-accordion" open={defaultOpen}>
      <summary>{title}</summary>
      <div className="doc-accordion-body">{children}</div>
    </details>
  );
}

export function Steps({ children }: Content) {
  return <ol className="doc-steps">{children}</ol>;
}

export function Step({ title, children }: Content & { title: string }) {
  return (
    <li className="doc-step">
      <strong>{title}</strong>
      <div>{children}</div>
    </li>
  );
}

export function Cards({ children }: Content) {
  return <div className="doc-cards">{children}</div>;
}

export function Card({ title, href, children }: Content & { title: string; href: string }) {
  return (
    <Link className="doc-card" href={href}>
      <span className="doc-card-title">
        <strong>{title}</strong>
        <ArrowUpRight size={16} aria-hidden="true" />
      </span>
      <span className="doc-card-description">{children}</span>
    </Link>
  );
}

export function FileTree({ children }: Content) {
  return (
    <ul className="doc-file-tree" aria-label="Example file structure">
      {children}
    </ul>
  );
}

export function File({ name }: { name: string }) {
  return (
    <li className="doc-file">
      <FileText size={16} aria-hidden="true" />
      <span>{name}</span>
    </li>
  );
}

export function Folder({
  name,
  children,
  defaultOpen = false,
}: Content & { name: string; defaultOpen?: boolean }) {
  return (
    <li className="doc-folder">
      <details open={defaultOpen}>
        <summary>
          <FolderClosed size={16} aria-hidden="true" />
          <span>{name}</span>
        </summary>
        <ul>{children}</ul>
      </details>
    </li>
  );
}
