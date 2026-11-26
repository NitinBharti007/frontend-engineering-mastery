import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  accent: "bg-accent text-accent-foreground",
} as const;

export function Tag({
  className,
  variant = "neutral",
  ...props
}: ComponentProps<"span"> & { variant?: keyof typeof variants }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[5px] rounded-sm px-2 py-1 text-[11px] font-semibold",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
