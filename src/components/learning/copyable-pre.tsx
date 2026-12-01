"use client";

import { CodeXml } from "lucide-react";
import { useRef, type ComponentPropsWithoutRef } from "react";
import { CopyButton } from "./copy-button";

type PreProps = ComponentPropsWithoutRef<"pre"> & {
  "data-language"?: string;
  "data-title"?: string;
};

export function CopyablePre(props: PreProps) {
  const ref = useRef<HTMLPreElement>(null);
  const language = props["data-language"] ?? props.className?.match(/language-([\w-]+)/)?.[1];
  const label = props.title ?? props["data-title"] ?? language ?? "Code example";

  function getText() {
    const source = ref.current?.querySelector("code") ?? ref.current;
    if (!source) return "";
    const clone = source.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(".nd-copy-ignore").forEach((node) => node.replaceWith("\n"));
    return clone.textContent ?? "";
  }

  return (
    <figure className="learning-snippet">
      <div className="learning-snippet-header">
        <figcaption>
          <CodeXml size={15} aria-hidden="true" />
          <span>{label}</span>
        </figcaption>
        <CopyButton getText={getText} />
      </div>
      <pre tabIndex={0} aria-label={"Code example: " + label} {...props} ref={ref} />
    </figure>
  );
}
