import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Panel } from "@/components/ui/panel";
import { CodeBlock } from "@/components/ui/code-block";
import { DesignSystemDemo } from "./design-system-demo";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const palettes = [
  {
    title: "Studio / Light",
    description: "Warm ivory, deep ink, cobalt and restrained amber.",
    colors: ["#F7F7F3", "#FFFEFA", "#202733", "#284EC7", "#A65C23"],
  },
  {
    title: "Night Lab / Dark",
    description: "Graphite, high-contrast text, mint and warm gold.",
    colors: ["#141A1C", "#1C2629", "#EDF2ED", "#9CE7BA", "#EBBE81"],
  },
];

export default function DesignSystemPage() {
  return (
    <>
      <div className="fem-breadcrumb">
        <span>Workspace</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Design system</span>
      </div>
      <div className="mb-[27px]">
        <p className="eyebrow !text-primary">Studio × Night Lab × Fieldnotes</p>
        <h1 className="editorial-heading mb-3 mt-2">A consistent visual language.</h1>
        <p className="max-w-[700px] text-[15px] leading-[1.65] text-muted-foreground">
          The selected hybrid combines a calm, cobalt-accented learning workspace with a
          mint-on-charcoal dark theme and an editorial reading experience. The UI prioritizes
          learning, not decoration.
        </p>
      </div>
      <div className="mb-5">
        <ThemeSwitcher />
      </div>
      <section
        aria-label="Design foundations"
        className="grid min-w-0 grid-cols-1 gap-[15px] md:grid-cols-2"
      >
        {palettes.map(({ title, description, colors }) => (
          <Panel key={title}>
            <h2 className="text-base font-bold tracking-[-.3px]">{title}</h2>
            <p className="mb-3 mt-2 text-[13px] text-muted-foreground">{description}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-3 lg:grid-cols-5">
              {colors.map((color) => (
                <div key={color} className="min-w-0">
                  <div
                    className="h-[54px] rounded-sm border border-border"
                    style={{ backgroundColor: color }}
                  />
                  <span className="mt-1 block break-all font-mono text-[10px]">{color}</span>
                </div>
              ))}
            </div>
          </Panel>
        ))}
        <Panel>
          <p className="eyebrow !text-primary">Typography</p>
          <h2 className="mb-3 mt-3 font-serif text-[clamp(28px,3.6vw,38px)] leading-tight tracking-[-1.3px]">
            Understand the <em className="text-primary">why.</em>
          </h2>
          <p className="mb-3 text-[13px] leading-relaxed text-muted-foreground">
            Editorial serif headings, system sans-serif UI and readable monospace code. Long lessons
            get a comfortable reading width.
          </p>
          <pre className="rounded-md bg-muted p-3 text-xs">
            <code className="font-mono">const learning = practice();</code>
          </pre>
        </Panel>
        <DesignSystemDemo />
        <Panel className="md:col-span-2">
          <p className="eyebrow !text-primary">Learning components</p>
          <h2 className="mb-2 mt-2 text-base font-bold">Code display</h2>
          <p className="mb-4 text-[13px] text-muted-foreground">
            A consistent high-contrast code surface across both themes. The executable playground
            comes in a later milestone.
          </p>
          <CodeBlock
            filename="closures.js"
            code={
              "function createCounter() {\n  let count = 0;\n  return () => ++count;\n}\n\nconst next = createCounter();\nconsole.log(next()); // 1"
            }
          />
        </Panel>
      </section>
      <footer className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-[11px] text-muted-foreground">
        <span>Hybrid V2 · Design system implementation</span>
        <a
          className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
          href="https://ui.shadcn.com/docs/theming"
          target="_blank"
          rel="noreferrer"
        >
          Theme token reference <ArrowUpRight size={12} aria-hidden="true" />
        </a>
      </footer>
    </>
  );
}
