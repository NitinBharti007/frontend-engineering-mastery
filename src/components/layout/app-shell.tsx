"use client";

import { Menu, Search, UserRound } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { SearchEntry } from "@/lib/navigation";
import { Brand } from "./brand";
import { HeaderThemeToggle } from "./header-theme-toggle";
import { Sidebar } from "./sidebar";
import { LearningSyncController } from "@/components/learning/learning-sync-status";

const SearchDialog = dynamic(() => import("./search-dialog").then((module) => module.SearchDialog));

export function AppShell({
  children,
  chapterSearch,
}: {
  children: ReactNode;
  chapterSearch: SearchEntry[];
}) {
  const pathname = usePathname() ?? "/";
  const drawerRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchMounted, setSearchMounted] = useState(false);
  const pendingSearch = useRef(false);
  const closeDrawer = useCallback(() => drawerRef.current?.close(), []);
  const openDrawer = (fromPointer: boolean) => {
    const drawer = drawerRef.current;
    if (!drawer || drawer.open) return;
    drawer.showModal();
    // A pointer-opened drawer should not immediately outline the close button.
    // Keyboard activation still places focus on the first actionable control.
    const selector = fromPointer ? "[data-drawer-start]" : ".fem-drawer-close";
    drawer.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    setDrawerOpen(drawer.open);
  };
  const openSearch = useCallback(() => {
    closeDrawer();
    const dialog = searchRef.current;
    if (!dialog) {
      pendingSearch.current = true;
      setSearchMounted(true);
      return;
    }
    if (!dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLInputElement>("[data-search-input]")?.focus();
    }
  }, [closeDrawer]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    };
    const desktop = window.matchMedia("(min-width: 851px)");
    const onResize = () => {
      if (desktop.matches) closeDrawer();
    };
    document.addEventListener("keydown", shortcut);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", shortcut);
      desktop.removeEventListener("change", onResize);
    };
  }, [closeDrawer, openSearch]);

  const onSearchReady = useCallback(() => {
    if (pendingSearch.current) {
      pendingSearch.current = false;
      openSearch();
    }
  }, [openSearch]);

  // Close overlays on browser back/forward or programmatic route changes.
  useEffect(() => {
    pendingSearch.current = false;
    drawerRef.current?.close();
    searchRef.current?.close();
  }, [pathname]);

  return (
    <>
      <LearningSyncController />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="fem-header">
        <button
          type="button"
          className="fem-icon-button fem-menu-button"
          aria-label="Open navigation"
          aria-expanded={drawerOpen}
          aria-controls="fem-mobile-navigation"
          onClick={(event) => openDrawer(event.detail > 0)}
        >
          <Menu aria-hidden="true" />
        </button>
        <Brand />
        <div className="fem-header-tools">
          <button
            type="button"
            className="fem-search-trigger"
            aria-label="Search handbook Ctrl K"
            aria-keyshortcuts="Control+K Meta+K"
            onClick={openSearch}
          >
            <Search size={17} aria-hidden="true" />
            <span className="fem-search-label">Search handbook</span>
            <kbd aria-hidden="true">Ctrl K</kbd>
          </button>
          <a
            href="https://github.com/NitinBharti007/frontend-engineering-mastery"
            target="_blank"
            rel="noreferrer"
            className="fem-header-repository"
            aria-label="View source on GitHub (opens in a new tab)"
            title="View source on GitHub"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.09.67-3.74-1.31-3.74-1.31-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.82 1.6 3.21 1.15.1-.73.39-1.23.71-1.51-2.47-.28-5.07-1.23-5.07-5.49 0-1.21.43-2.2 1.14-2.98-.11-.28-.49-1.41.11-2.94 0 0 .93-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.6 1.53.22 2.66.11 2.94.71.78 1.14 1.77 1.14 2.98 0 4.27-2.61 5.2-5.09 5.48.4.35.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
            </svg>
          </a>
          <HeaderThemeToggle />
          <Link href="/account" prefetch={false} className="fem-avatar" aria-label="My account">
            <UserRound size={18} aria-hidden="true" />
          </Link>
        </div>
      </header>
      <div className="fem-layout">
        <aside className="fem-sidebar" aria-label="Learning navigation">
          <Sidebar />
        </aside>
        <main id="main-content" className="fem-main" tabIndex={-1}>
          {children}
        </main>
      </div>
      <dialog
        id="fem-mobile-navigation"
        className="fem-mobile-drawer"
        ref={drawerRef}
        aria-label="Navigation"
        onClose={() => setDrawerOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
      >
        <div className="fem-drawer-inner">
          <Sidebar onNavigate={closeDrawer} onClose={closeDrawer} />
        </div>
      </dialog>
      {searchMounted && (
        <SearchDialog dialogRef={searchRef} chapterSearch={chapterSearch} onReady={onSearchReady} />
      )}
    </>
  );
}
