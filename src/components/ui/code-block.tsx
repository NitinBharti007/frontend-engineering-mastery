import { cn } from "@/lib/utils";

export function CodeBlock({
  filename,
  code,
  className,
}: {
  filename: string;
  code: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-border bg-code text-code-foreground",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-code-muted/25 px-4 py-3 text-xs text-code-muted">
        <span className="font-mono break-all">{filename}</span>
        <span>Read only</span>
      </div>
      <pre
        className="p-4 text-xs leading-relaxed"
        tabIndex={0}
        aria-label={`Code example: ${filename}`}
      >
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}
