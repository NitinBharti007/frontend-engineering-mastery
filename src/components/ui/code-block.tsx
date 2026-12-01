import { CopyablePre } from "@/components/learning/copyable-pre";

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
    <div className={className}>
      <CopyablePre title={filename}>
        <code>{code}</code>
      </CopyablePre>
    </div>
  );
}
