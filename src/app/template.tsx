import type { ReactNode } from "react";

/** The root shell stays mounted; only the route content animates. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="fem-page page-enter">{children}</div>;
}
