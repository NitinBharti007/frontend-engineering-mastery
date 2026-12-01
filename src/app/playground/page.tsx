import { redirect } from "next/navigation";

// Preserve old bookmarks without maintaining a separate coding lab.
export default function LegacyPlaygroundPage() {
  redirect("/learn");
}
