"use client";

import { useLearningTrack } from "@/lib/learning-track";

export function HomeStats() {
  const track = useLearningTrack();
  const stats = [
    ["20", "Curriculum modules"],
    ["8", "Handbook volumes"],
    [
      track === "intensive" ? "35 days" : "28 weeks",
      track === "intensive" ? "Intensive study plan" : "Standard study plan",
    ],
    ["01–20", "Foundations to architecture"],
  ];
  return (
    <div className="fem-stats">
      {stats.map(([value, label]) => (
        <div className="fem-stat" key={label}>
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
