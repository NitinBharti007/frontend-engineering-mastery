"use client";

import { Copy, Check } from "lucide-react";
import { useState } from "react";

export function CopyButton({ getText }: { getText: () => string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(getText());
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <span className="learning-copy">
      <button type="button" className="fem-action core-smallbtn" onClick={() => void copy()}>
        {status === "copied" ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <Copy size={14} aria-hidden="true" />
        )}
        Copy
      </button>
      <span role="status" className="learning-copy-status">
        {status === "copied" ? "Copied" : status === "failed" ? "Select and copy manually." : ""}
      </span>
    </span>
  );
}
