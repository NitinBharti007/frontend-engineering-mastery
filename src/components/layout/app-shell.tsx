"use client";

import { Github, Menu, Search, UserRound } from "lucide-react";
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
            aria-label="Search handbook"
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
            <Github size={19} aria-hidden="true" />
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
