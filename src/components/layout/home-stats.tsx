import { chapters } from "@/lib/curriculum";
import { modules } from "@/lib/navigation";

export function HomeStats() {
  const label = chapters.length + " published chapters · " + modules.length + " modules planned";
  return <p className="doc-handbook-meta">{label}</p>;
}
