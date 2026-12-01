import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { publishedChapters } from "@/lib/handbook-source";

// Match existing compiled headings rather than guessing the MDX slug format.
const experiments: Record<string, readonly (readonly [string, string])[]> = {
  "01.01": [
    ["A worked example: sending a request across networks", "Packet journey"],
    ["05. From a URL to a page", "Request journey"],
  ],
  "01.02": [
    ["02. Anatomy of a URL", "URL explorer"],
    ["04. Domain names and DNS", "DNS resolution"],
  ],
  "01.03": [
    ["A complete request and response", "HTTP exchange"],
    ["The TCP three-way handshake", "TCP handshake"],
    ["The secure handshake", "TLS handshake"],
    ["HTTP/3 and QUIC", "HTTP version comparison"],
  ],
  "19.01": [
    ["04. Requirements come before technology", "Requirements story"],
    ["06. High-level design: the map of the system", "Architecture map"],
    ["Try it: follow one real-looking search", "Search request flow"],
    ["Try it: see what the shopper actually sees", "Search interface states"],
    ["Try it: design the same shop at two different scales", "Catalog strategy"],
  ],
  "19.02": [
    ["Try it: a sale is coming", "Capacity estimation"],
    ["Try it: the misleading average", "Latency percentiles"],
  ],
  "19.03": [
    ["Try it: change one business rule", "Architecture impact"],
    ["04. Layers: what belongs where?", "Boundary workshop"],
    ["D — Dependency Inversion Principle (DIP)", "Provider switching"],
    ["Practice all five decisions", "SOLID workshop"],
  ],
  "19.04": [
    ["01. Asha adds a keyboard, but the cart badge stays at zero", "Cart ownership"],
    ["02. The six useful categories of state", "State ownership"],
    ["09. State machines: prevent impossible combinations", "Checkout state machine"],
  ],
  "19.05": [
    ["03. Nested data and normalized data", "Data normalization"],
    ["08. Runtime validation", "Contract validation"],
  ],
  "19.06": [
    ["03. Follow a Hypertext Transfer Protocol request", "API request exchange"],
    ["10. Intent-based contracts", "TaskSpace API workshop"],
    ["11. Data Transfer Objects and contract validation", "API contract validation"],
    ["13. Over-fetching and under-fetching", "Payload comparison"],
    ["16. Backend for Frontend architecture", "Integration architecture"],
  ],
};

const categories = [
  { id: 1, title: "Web and browser fundamentals" },
  { id: 19, title: "Frontend system design" },
];

export function EngineeringLabs() {
  const chapters = publishedChapters().flatMap(({ chapter, page }) => {
    const items = experiments[chapter.id];
    if (!items) return [];
    return [
      {
        chapter,
        labs: items.map(([heading, label]) => {
          const target = page.data.toc.find((item) => item.title === heading);
          if (!target) {
            throw new Error("Missing engineering lab heading: " + chapter.id + " / " + heading);
          }
          return { label, href: page.url + target.url };
        }),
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
        Open an experiment to try it in its original chapter, where the explanation and context
        are available. New labs will appear here as the handbook grows.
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
