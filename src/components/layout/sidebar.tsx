"use client";

import Link from "next/link";
import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  CodeXml,
  FlaskConical,
  House,
  Map,
  MessageSquareText,
  Palette,
  SquareTerminal,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { isRouteActive, quickLinks, workspaceLinks } from "@/lib/navigation";
import { useLearningTrack } from "@/lib/learning-track";

const icons = {
  home: House,
  map: Map,
  book: BookOpen,
  terminal: SquareTerminal,
  message: MessageSquareText,
  chart: ChartNoAxesColumnIncreasing,
  code: CodeXml,
  flask: FlaskConical,
  palette: Palette,
};
type Item = { href: string; label: string; icon: keyof typeof icons; badge?: string };

function NavGroup({
  title,
  items,
  pathname,
  onNavigate,
}: {
  title: string;
  items: readonly Item[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="fem-side-group" aria-label={title}>
      <p className="eyebrow">{title}</p>
      {items.map(({ href, label, icon, badge }) => {
        const Icon = icons[icon];
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className="fem-side-link"
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
            {badge && <span className="fem-side-badge">{badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname() ?? "/";
  const track = useLearningTrack();
  return (
    <div className="fem-sidebar-content">
      <NavGroup
        title="Workspace"
        items={workspaceLinks}
        pathname={pathname}
        onNavigate={onNavigate}
      />
      <section className="fem-side-track" aria-label="Your learning track">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow">Your learning track</span>
          <span className="fem-status-dot" aria-hidden="true" />
        </div>
        <strong>{track === "intensive" ? "Intensive · 35 days" : "Standard · 28 weeks"}</strong>
        <Progress value={0} label="Module completion — tracking not available yet" />
        <span className="text-xs text-muted-foreground">0 of 20 modules</span>
        <Link
          href="/roadmap"
          onClick={onNavigate}
          className="text-xs font-semibold text-primary hover:underline"
        >
          View study plan →
        </Link>
      </section>
      <NavGroup
        title="Quick access"
        items={quickLinks}
        pathname={pathname}
        onNavigate={onNavigate}
      />
      <div className="fem-side-bottom">
        <div className="flex items-center gap-2">
          <span className="fem-status-dot" aria-hidden="true" />
          <strong>Handbook · v0.3</strong>
        </div>
        <p className="mt-1.5">
          Learning workspace under development. Progress tracking will follow.
        </p>
      </div>
    </div>
  );
}
