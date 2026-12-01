"use client";

import Link from "next/link";
import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  House,
  Map,
  MessageSquareText,
  Palette,
  SquareTerminal,
  X,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { isRouteActive, workspaceLinks } from "@/lib/navigation";
import { SyncStatus } from "@/components/learning/learning-sync-status";
import { useLearningProgress } from "@/lib/learning-progress";
import { HandbookNavigation } from "./handbook-navigation";

const icons = {
  home: House,
  map: Map,
  book: BookOpen,
  terminal: SquareTerminal,
  message: MessageSquareText,
  chart: ChartNoAxesColumnIncreasing,
  palette: Palette,
};
const destinations = [
  ...workspaceLinks,
  { href: "/design-system", label: "Design system", icon: "palette" },
] as const;

export function Sidebar({
  onNavigate,
  onClose,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname() ?? "/";
  const progress = useLearningProgress();

  return (
    <div className="fem-sidebar-content">
      <nav className="fem-side-group" aria-label="Workspace">
        {onClose ? (
          <div className="fem-side-group-heading">
            <p className="eyebrow">Workspace</p>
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
          <p className="eyebrow">Workspace</p>
        )}
        {destinations.map(({ href, label, icon }) => {
          const Icon = icons[icon];
          return (
            <Link
              key={href}
              href={href}
              className="fem-side-link"
              aria-current={pathname === href ? "page" : undefined}
              data-section-active={isRouteActive(pathname, href)}
              onClick={onNavigate}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <HandbookNavigation
        key={pathname}
        pathname={pathname}
        completed={progress.chapters}
        onNavigate={onNavigate}
      />
      <div className="fem-side-bottom">
        <SyncStatus compact />
      </div>
    </div>
  );
}
