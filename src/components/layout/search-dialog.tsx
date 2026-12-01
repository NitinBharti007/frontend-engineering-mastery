"use client";

import { BookOpen, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { searchHandbook, type SearchEntry } from "@/lib/navigation";

export function SearchDialog({
  dialogRef,
  chapterSearch,
  onReady,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  chapterSearch: SearchEntry[];
  onReady: () => void;
}) {
  const [query, setQuery] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const results = searchHandbook(query, chapterSearch);
  const close = () => dialogRef.current?.close();
  useEffect(() => onReady(), [onReady]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" && event.target === inputRef.current && results[0]) {
      event.preventDefault();
      close();
      router.push(results[0].href);
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    if (!links.length) return;
    if (event.target !== inputRef.current && !links.includes(event.target as HTMLAnchorElement))
      return;
    event.preventDefault();
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === "ArrowUp" && index === 0) {
      inputRef.current?.focus();
      return;
    }
    const next =
      index < 0
        ? event.key === "ArrowDown"
          ? 0
          : links.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
    links[next]?.focus();
    links[next]?.scrollIntoView({ block: "nearest" });
  }

  return (
    <dialog
      ref={dialogRef}
      id="fem-search-dialog"
      className="fem-search-dialog"
      aria-labelledby="fem-search-title"
      onClose={() => setQuery("")}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div onKeyDown={onKeyDown}>
        <h2 id="fem-search-title" className="sr-only">
          Search handbook
        </h2>
        <div className="fem-search-head">
          <Search size={20} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            data-search-input
            aria-label="Search chapters, modules or pages"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the handbook…"
          />
          <button
            type="button"
            className="fem-search-close"
            onClick={close}
            aria-label="Esc — Close search"
          >
            <span>Esc</span>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="fem-search-meta">
          <span>{query.trim() ? "Matching pages" : "Browse the handbook"}</span>
          <p role="status">{results.length} results</p>
        </div>
        <div ref={listRef} className="fem-search-results">
          {results.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              No matching chapters, modules or pages.
            </p>
          ) : (
            results.map(({ href, label, detail }) => (
              <Link key={href} href={href} onClick={close} className="fem-search-result">
                <BookOpen size={19} className="shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0">
                  <strong>{label}</strong>
                  <small>{detail}</small>
                </span>
              </Link>
            ))
          )}
        </div>
        <div className="fem-search-footer">
          <span>↑ ↓ Navigate · Enter Open · Esc Close</span>
          <span>Chapter and curriculum index</span>
        </div>
      </div>
    </dialog>
  );
}
