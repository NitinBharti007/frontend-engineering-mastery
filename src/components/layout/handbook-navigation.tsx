"use client";

import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { chapterHref, chaptersForModule, volumes } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";
import { groupedSystemDesignChapters } from "@/lib/system-design-groups";

type Props = {
  pathname: string;
  completed: readonly string[];
  onNavigate?: () => void;
};

const publishedVolumes = volumes
  .map((volume) => ({
    ...volume,
    modules: volume.moduleIds
      .map((id) => ({ ...modules[id - 1], chapters: chaptersForModule(id) }))
      .filter((module) => module.chapters.length > 0),
  }))
  .filter((volume) => volume.modules.length > 0);

/** Published links only: planned chapters continue to live in the curriculum roadmap. */
export function HandbookNavigation({ pathname, completed, onNavigate }: Props) {
  const tree = useRef<HTMLElement>(null);

  useEffect(() => {
    const current = tree.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const sidebar = tree.current?.closest<HTMLElement>(".fem-sidebar, .fem-mobile-drawer");
    if (!current || !sidebar || !sidebar.clientHeight) return;
    const visible = sidebar.getBoundingClientRect();
    const row = current.getBoundingClientRect();
    if (row.bottom > visible.bottom - 12) {
      sidebar.scrollTop += row.bottom - visible.bottom + 12;
    } else if (row.top < visible.top + 12) {
      sidebar.scrollTop += row.top - visible.top - 12;
    }
  }, [pathname]);

  return (
    <nav ref={tree} aria-label="Handbook chapters" className="fem-handbook-tree">
      <p className="fem-nav-caption">Handbook</p>
      {publishedVolumes.map((volume) => (
        <div className="fem-tree-volume" key={volume.id}>
          <p className="fem-tree-volume-label">{volume.title}</p>
          {volume.modules.map((module) => {
            const active = module.chapters.some((chapter) => chapterHref(chapter) === pathname);
            return (
              <details
                key={module.id}
                open={active || pathname === "/learn"}
                className="fem-tree-folder"
              >
                <summary data-current-module={active}>
                  <ChevronRight size={15} aria-hidden="true" />
                  <span>{module.title}</span>
                </summary>
                <div className="fem-tree-children">
                  {module.id === 19
                    ? groupedSystemDesignChapters(module.chapters).map((group) => {
                        const groupActive = group.chapters.some(
                          (chapter) => chapterHref(chapter) === pathname,
                        );
                        if (group.chapters.length === 0) return null;
                        return (
                          <details
                            key={group.id}
                            className="fem-tree-folder fem-tree-topic"
                            open={groupActive}
                          >
                            <summary data-current-module={groupActive}>
                              <ChevronRight size={15} aria-hidden="true" />
                              <span>{group.title}</span>
                              <small>{group.chapters.length}</small>
                            </summary>
                            <div className="fem-tree-children">
                              {group.chapters.map((chapter) => {
                                const href = chapterHref(chapter);
                                const done = completed.includes(chapter.id);
                                return (
                                  <Link
                                    key={chapter.id}
                                    href={href}
                                    aria-current={href === pathname ? "page" : undefined}
                                    className="fem-tree-chapter"
                                    onClick={onNavigate}
                                    prefetch={false}
                                  >
                                    <span>{chapter.title}</span>
                                    {done && (
                                      <Check
                                        size={14}
                                        className="fem-tree-completed"
                                        aria-label="Completed"
                                      />
                                    )}
                                  </Link>
                                );
                              })}
                            </div>
                          </details>
                        );
                      })
                    : module.chapters.map((chapter) => {
                        const href = chapterHref(chapter);
                        const done = completed.includes(chapter.id);
                        return (
                          <Link
                            key={chapter.id}
                            href={href}
                            aria-current={href === pathname ? "page" : undefined}
                            className="fem-tree-chapter"
                            onClick={onNavigate}
                            prefetch={false}
                          >
                            <span>{chapter.title}</span>
                            {done && (
                              <Check
                                size={14}
                                className="fem-tree-completed"
                                aria-label="Completed"
                              />
                            )}
                          </Link>
                        );
                      })}
                </div>
              </details>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
