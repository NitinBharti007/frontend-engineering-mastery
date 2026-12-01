"use client";

import { chapters, volumes } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";
import { useLearningTrack } from "@/lib/learning-track";

export function HomeStats() {
  const track = useLearningTrack();
  return (
    <dl className="doc-overview-facts" aria-label="Handbook at a glance">
      {[
        [chapters.length, "Published chapters"],
        [modules.length, "Planned modules"],
        [volumes.length, "Volumes"],
        [track === "intensive" ? "30 days" : "28 weeks", "Study plan"],
      ].map(([value, label]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
