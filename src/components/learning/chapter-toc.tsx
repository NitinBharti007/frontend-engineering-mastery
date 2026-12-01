"use client";

import { ListTree } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Heading = { url: string; title: ReactNode; depth: number };
type Contents = { items: readonly Heading[]; active: string | undefined };

const ContentsContext = createContext<Contents>({ items: [], active: undefined });

function anchorId(url: string) {
  try {
    return decodeURIComponent(url.slice(1));
  } catch {
    return url.slice(1);
  }
}

/**
 * Share a reading location between desktop and mobile contents.
 * Recompute once per animation frame, including when the reader reflows.
 */
export function ChapterContentsProvider({
  items,
  children,
}: {
  items: readonly Heading[];
  children: ReactNode;
}) {
  const [active, setActive] = useState<string>();

  useEffect(() => {
    let frame: number | undefined;
    const headings = items.map((item) => ({
      url: item.url,
      element: document.getElementById(anchorId(item.url)),
    }));
    const header = document.querySelector(".fem-header");
    const mobile = document.querySelector<HTMLDetailsElement>(".mdx-mobile-toc");
    const reader = document.querySelector(".mdx-layout .fem-mdx");

    function measure() {
      frame = undefined;
      // The open overlay has its own scroll position. Keep the reader location stable
      // while the learner is choosing a section, then resume tracking on close.
      if (mobile?.open) return;
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      const padding = Number.parseFloat(
        getComputedStyle(document.documentElement).scrollPaddingTop,
      );
      const mobileHeight = mobile?.getClientRects().length
        ? (mobile.querySelector("summary")?.getBoundingClientRect().height ?? 44)
        : 0;
      const readingLine = Math.max(headerBottom, padding || 0) + mobileHeight + 12;
      let next: string | undefined = headings[0]?.url;

      for (const { url, element } of headings) {
        if (!element || !element.getClientRects().length) continue;
        if (element.getBoundingClientRect().top > readingLine) break;
        next = url;
      }
      // A fragment aligned just below the sticky controls wins over a nearby subheading.
      const fragment = headings.find(({ url }) => anchorId(url) === anchorId(location.hash));
      const fragmentTop = fragment?.element?.getBoundingClientRect().top;
      const anchorLine = Math.max(headerBottom, padding || 0) + mobileHeight;
      if (fragment && fragmentTop !== undefined && Math.abs(fragmentTop - anchorLine) <= 12) {
        next = fragment.url;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        next = headings.at(-1)?.url;
      }
      setActive(next);
    }

    function schedule() {
      if (frame === undefined) frame = window.requestAnimationFrame(measure);
    }

    const observer = new ResizeObserver(schedule);
    if (reader) observer.observe(reader);
    if (header) observer.observe(header);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    mobile?.addEventListener("toggle", schedule);
    schedule();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      mobile?.removeEventListener("toggle", schedule);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, [items]);

  return <ContentsContext value={{ items, active }}>{children}</ContentsContext>;
}

function railOffset(depth: number) {
  return 6 + 12 * Math.max(0, Math.min(depth - 2, 2));
}

/** Scroll only the contents panel, never the reading viewport or keyboard focus. */
function revealActive(container: HTMLElement | null) {
  const item = container?.querySelector<HTMLElement>('[aria-current="location"]');
  if (!container || !item || container.clientHeight === 0) return;

  const viewport = container.getBoundingClientRect();
  const row = item.getBoundingClientRect();
  if (row.top < viewport.top + 6) {
    container.scrollTop += row.top - viewport.top - 6;
  } else if (row.bottom > viewport.bottom - 6) {
    container.scrollTop += row.bottom - viewport.bottom + 6;
  }
}

type LinksProps = { mobile?: boolean; onSelect?: (url: string) => void };

function ContentsLinks({ mobile = false, onSelect }: LinksProps) {
  const { items, active } = useContext(ContentsContext);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    revealActive(ref.current);
  }, [active]);

  return (
    <nav
      ref={ref}
      aria-label="Chapter sections"
      className={mobile ? "mdx-toc-links mdx-mobile-toc-links" : "mdx-toc-links"}
    >
      {items.map((item, index) => {
        const offset = railOffset(item.depth);
        const previous = railOffset(items[index - 1]?.depth ?? item.depth);
        const branched = previous !== offset;
        const selected = item.url === active;

        return (
          <a
            key={item.url}
            href={item.url}
            data-depth={item.depth}
            data-active={selected}
            aria-current={selected ? "location" : undefined}
            className="mdx-toc-link"
            style={{ paddingInlineStart: offset + 14 }}
            onClick={(event) => {
              if (
                onSelect &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.shiftKey &&
                !event.altKey
              ) {
                const target = document.getElementById(anchorId(item.url));
                if (!target) return;
                event.preventDefault();
                onSelect(item.url);
              }
            }}
          >
            {branched && (
              <svg
                className="mdx-toc-branch"
                data-toc-branch=""
                viewBox="0 0 40 10"
                aria-hidden="true"
                focusable="false"
              >
                <path d={`M${previous + 0.5} 0 L${offset + 0.5} 10`} />
              </svg>
            )}
            <span
              className="mdx-toc-rail"
              aria-hidden="true"
              style={{ insetInlineStart: offset, top: branched ? 10 : 0 }}
            />
            <span className="mdx-toc-label">{item.title}</span>
          </a>
        );
      })}
    </nav>
  );
}

export function ChapterTocDesktop() {
  const { items } = useContext(ContentsContext);
  if (!items.length) return null;

  return (
    <aside className="core-toc mdx-toc" aria-label="On this page">
      <div className="mdx-toc-title">
        <ListTree size={16} aria-hidden="true" />
        On this page
      </div>
      <ContentsLinks />
      <Link className="mdx-toc-footer" href="/learn">
        All published chapters →
      </Link>
    </aside>
  );
}

export function ChapterTocMobile() {
  const { items, active } = useContext(ContentsContext);
  const details = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const currentIndex = items.findIndex((item) => item.url === active);
  const progress = (currentIndex + 1) / Math.max(items.length, 1);

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      const panel = details.current;
      if (panel?.open && event.target instanceof Node && !panel.contains(event.target)) {
        panel.open = false;
      }
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  if (!items.length) return null;

  function close() {
    if (details.current) details.current.open = false;
    trigger.current?.focus({ preventScroll: true });
  }

  function toggle() {
    const panel = details.current;
    if (!panel) return;
    const readingPosition = window.scrollY;
    panel.open = !panel.open;
    // Opening the contents is not navigation. Prevent disclosure focus/layout
    // adjustments from moving the document to the original summary location.
    if (window.scrollY !== readingPosition) {
      window.scrollTo({ top: readingPosition, behavior: "instant" });
    }
  }

  function navigate(url: string) {
    if (details.current) details.current.open = false;
    const target = document.getElementById(anchorId(url));
    if (!target) return;
    if (anchorId(location.hash) !== anchorId(url)) history.pushState(history.state, "", url);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    // Close the disclosure before calculating the final anchor position.
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }

  return (
    <details
      ref={details}
      className="mdx-mobile-toc"
      onToggle={() => {
        if (details.current?.open) {
          revealActive(details.current.querySelector(".mdx-mobile-toc-links"));
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && details.current?.open) {
          event.preventDefault();
          close();
        }
      }}
    >
      <summary
        ref={trigger}
        onClick={(event) => {
          event.preventDefault();
          toggle();
        }}
      >
        <svg className="mdx-toc-progress" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="7" className="mdx-toc-progress-track" />
          <circle
            cx="10"
            cy="10"
            r="7"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - progress}
            transform="rotate(-90 10 10)"
            className="mdx-toc-progress-value"
          />
        </svg>
        <span className="mdx-toc-mobile-heading">On this page</span>
        <span className="mdx-toc-mobile-current">
          {items[currentIndex]?.title ?? "On this page"}
        </span>
      </summary>
      <ContentsLinks mobile onSelect={navigate} />
    </details>
  );
}
