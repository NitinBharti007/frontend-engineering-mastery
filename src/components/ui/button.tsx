import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "border-primary bg-primary text-primary-foreground hover:opacity-90",
  secondary: "border-border bg-panel text-foreground hover:border-primary",
  ghost: "border-transparent bg-transparent text-foreground hover:bg-muted",
} as const;

const sizes = {
  default: "min-h-11 px-[15px] py-2.5 text-[13px]",
  small: "min-h-9 px-2.5 py-[7px] text-xs",
  icon: "size-11 p-0",
} as const;

export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function Button({
  className,
  variant = "primary",
  size = "default",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-md border font-semibold leading-[1.3] transition-[background-color,border-color,opacity,transform] duration-150 motion-safe:hover:-translate-y-px disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-[18px] [&_svg]:shrink-0",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
