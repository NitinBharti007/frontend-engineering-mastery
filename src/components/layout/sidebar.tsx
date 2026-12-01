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
  X,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { isRouteActive, quickLinks, workspaceLinks } from "@/lib/navigation";
import { useLearningTrack } from "@/lib/learning-track";
import { SyncStatus } from "@/components/learning/learning-sync-status";
import { useLearningProgress } from "@/lib/learning-progress";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { HandbookNavigation } from "./handbook-navigation";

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
  onClose,
}: {
  title: string;
  items: readonly Item[];
  pathname: string;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  return (
    <nav className="fem-side-group" aria-label={title}>
      {onClose ? (
        <div className="fem-side-group-heading">
          <p className="eyebrow">{title}</p>
          <button
            type="button"
            className="fem-icon-button"
            aria-label="Close navigation"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </button>
        </div>
      ) : (
        <p className="eyebrow">{title}</p>
      )}
      {items.map(({ href, label, icon, badge }) => {
        const Icon = icons[icon];
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className="fem-side-link"
            aria-current={pathname === href ? "page" : active ? "location" : undefined}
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

export function Sidebar({
  onNavigate,
  onClose,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname() ?? "/";
  const track = useLearningTrack();
  const progress = useLearningProgress();
  return (
    <div className="fem-sidebar-content">
      <NavGroup
        title="Workspace"
        items={workspaceLinks}
        pathname={pathname}
        onNavigate={onNavigate}
        onClose={onClose}
      />
      <HandbookNavigation
        key={pathname}
        pathname={pathname}
        completed={progress.chapters}
        onNavigate={onNavigate}
      />
      <section className="fem-side-track" aria-label="Your learning track">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow">Your learning track</span>
          <span className="fem-status-dot" aria-hidden="true" />
        </div>
        <strong>{track === "intensive" ? "Intensive · 30 days" : "Standard · 28 weeks"}</strong>
        <Progress value={progress.modules.length * 5} label="Module completion" />
        <span className="text-xs text-muted-foreground">
          {progress.modules.length} of 20 modules
        </span>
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
        <div className="fem-side-footer-links">
          <Link href="/account" prefetch={false} onClick={onNavigate}>
            My account
          </Link>
          <a
            href="https://github.com/NitinBharti007/frontend-engineering-mastery"
            target="_blank"
            rel="noreferrer"
          >
            GitHub ↗
          </a>
        </div>
        <ThemeSwitcher compact />
        <SyncStatus compact />
      </div>
    </div>
  );
}
