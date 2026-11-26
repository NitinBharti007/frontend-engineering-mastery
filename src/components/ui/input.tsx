import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "min-h-11 w-full min-w-0 rounded-md border border-input bg-panel px-3 py-2 text-base text-foreground placeholder:text-muted-foreground disabled:opacity-60 sm:text-[13px]",
        className,
      )}
      {...props}
    />
  );
}
