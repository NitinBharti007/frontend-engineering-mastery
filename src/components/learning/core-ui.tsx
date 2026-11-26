import {
  Box,
  CodeXml,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { phases } from "@/lib/core-data";

const icons = {
  globe: Globe,
  code: CodeXml,
  terminal: SquareTerminal,
  layers: Layers,
  box: Box,
  shield: ShieldCheck,
  spark: Sparkles,
};

export function PhaseIcon({ name }: { name: (typeof phases)[number]["icon"] }) {
  const Icon = icons[name];
  return (
    <span className="core-phase-icon">
      <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
    </span>
  );
}

export function CoreHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="core-page-heading">
      <p className="eyebrow !text-primary">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
      {children}
    </div>
  );
}

export function Breadcrumb({ area, title }: { area: string; title: string }) {
  return (
    <div className="fem-breadcrumb">
      <span>{area}</span>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{title}</span>
    </div>
  );
}

export function CoreFooter({
  note,
  href,
  label,
}: {
  note: string;
  href: string;
  label: string;
}) {
  return (
    <footer className="core-footer">
      <span>{note}</span>
      <Link href={href}>{label} →</Link>
    </footer>
  );
}
