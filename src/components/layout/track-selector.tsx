"use client";

import { useLearningTrack, setLearningTrack } from "@/lib/learning-track";

const tracks = [
  {
    id: "intensive",
    title: "Intensive · 35 days",
    description: "5–6 hours per day · November 27–December 31, 2026",
  },
  {
    id: "standard",
    title: "Standard · 28 weeks",
    description: "1–2 hours per day · Flexible employee learning track",
  },
] as const;

export function TrackSelector() {
  const track = useLearningTrack();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 font-semibold">Your study plan</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {tracks.map(({ id, title, description }) => (
          <label
            key={id}
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-4 has-checked:border-primary has-checked:bg-accent"
          >
            <input
              type="radio"
              name="learning-track"
              value={id}
              className="mt-1 size-4 shrink-0 accent-primary"
              checked={track === id}
              onChange={() => setLearningTrack(id)}
            />
            <span>
              <strong className="block text-sm">{title}</strong>
              <span className="mt-1 block text-xs text-muted-foreground">{description}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
