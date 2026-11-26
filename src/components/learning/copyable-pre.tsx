"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import { CopyButton } from "./copy-button";

export function CopyablePre(props: ComponentPropsWithoutRef<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  return (
    <div className="learning-snippet">
      <div className="learning-snippet-header">
        <span>Code example</span>
        <CopyButton
          getText={() => (ref.current?.querySelector("code") ?? ref.current)?.textContent ?? ""}
        />
      </div>
      <pre {...props} ref={ref} />
    </div>
  );
}
