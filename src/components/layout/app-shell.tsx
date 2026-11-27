"use client";

import { Menu, Search, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { headerLinks, isRouteActive, type SearchEntry } from "@/lib/navigation";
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
  const openDrawer = () => {
    if (!drawerRef.current?.open) {
      drawerRef.current?.showModal();
      setDrawerOpen(Boolean(drawerRef.current?.open));
    }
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
          onClick={openDrawer}
        >
          <Menu aria-hidden="true" />
        </button>
        <Brand />
        <nav className="fem-header-links" aria-label="Main navigation">
          {headerLinks.map(({ href, label, sections }) => {
            const active = sections.some((section) => isRouteActive(pathname, section));
            return (
              <Link
                key={href}
                href={href}
                data-active={active}
                aria-current={pathname === href ? "page" : active ? "location" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="fem-header-tools">
          <button
            type="button"
            className="fem-search-trigger"
            aria-keyshortcuts="Control+K Meta+K"
            onClick={openSearch}
          >
            <Search size={17} aria-hidden="true" />
            <span className="fem-search-label">Search handbook</span>
            <kbd>Ctrl K</kbd>
          </button>
          <HeaderThemeToggle />
          <Link
            href="/account"
            prefetch={false}
            className="fem-avatar"
            aria-label="FE — My account"
          >
            FE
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
        aria-labelledby="fem-mobile-title"
        onClose={() => setDrawerOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
      >
        <div className="fem-drawer-inner">
          <div className="fem-drawer-heading">
            <h2 id="fem-mobile-title" className="text-sm font-semibold">
              Navigation
            </h2>
            <button
              type="button"
              className="fem-icon-button"
              aria-label="Close navigation"
              onClick={closeDrawer}
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <Sidebar onNavigate={closeDrawer} />
        </div>
      </dialog>
      {searchMounted && (
        <SearchDialog dialogRef={searchRef} chapterSearch={chapterSearch} onReady={onSearchReady} />
      )}
    </>
  );
}
