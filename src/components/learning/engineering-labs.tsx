import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { chapters as publishedChapters, chapterHref } from "@/lib/curriculum";
import { engineeringLabs } from "@/lib/engineering-labs";

const categories = [
  { id: 1, title: "Web and browser fundamentals" },
  { id: 19, title: "Frontend system design" },
];

export function EngineeringLabs() {
  const chapters = publishedChapters.flatMap((chapter) => {
    const items = engineeringLabs[chapter.id];
    if (!items) return [];
    return [
      {
        chapter,
        labs: items.map(([anchor, label]) => ({
          label,
          href: chapterHref(chapter) + "#" + anchor,
        })),
      },
    ];
  });
  const count = chapters.reduce((total, item) => total + item.labs.length, 0);

  return (
    <section className="doc-lab-section" id="labs" aria-labelledby="labs-title">
      <div className="doc-section-heading">
        <h2 id="labs-title">Engineering labs</h2>
        <span className="doc-quiet-label">{count} experiments available</span>
      </div>
      <p className="doc-practice-intro">
        Open an experiment to try it in its original chapter, where the explanation and context are
        available. New labs will appear here as the handbook grows.
      </p>
      <div className="doc-lab-directory">
        {categories.map((category) => (
          <section key={category.id} className="doc-lab-category" aria-label={category.title}>
            <h3>{category.title}</h3>
            <ul className="doc-lab-chapters">
              {chapters
                .filter(({ chapter }) => chapter.moduleId === category.id)
                .map(({ chapter, labs }) => (
                  <li key={chapter.id} className="doc-lab-chapter">
                    <span className="doc-lab-chapter-id">{chapter.id}</span>
                    <div className="doc-lab-chapter-body">
                      <h4>{chapter.title}</h4>
                      <ul className="doc-lab-links">
                        {labs.map((lab) => (
                          <li key={lab.label}>
                            <Link href={lab.href} prefetch={false}>
                              <span>{lab.label}</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        <section className="doc-lab-extra" id="closures" aria-labelledby="extra-practice-title">
          <h3 id="extra-practice-title">Additional JavaScript practice</h3>
          <p>The complete Advanced JavaScript module is planned. This exercise is available now.</p>
          <Link href="/playground/closures" className="doc-inline-link">
            JavaScript closures <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </section>
  );
}
