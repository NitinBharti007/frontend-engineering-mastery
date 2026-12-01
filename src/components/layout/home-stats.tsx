import { chapters, volumes } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";

export function HomeStats() {
  return (
    <p className="doc-handbook-meta">
      {chapters.length} published chapters · {volumes.length} volumes · {modules.length}{" "}
      curriculum modules
    </p>
  );
}
