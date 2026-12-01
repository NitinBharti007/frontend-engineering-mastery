import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Panel } from "@/components/ui/panel";
import { CodeBlock } from "@/components/ui/code-block";
import { DesignSystemDemo } from "./design-system-demo";
import { DocumentationDemo } from "./documentation-demo";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const palettes = [
  {
    title: "Documentation / Light",
    description: "Warm neutral surfaces, ink text and accessible blue.",
    colors: [
      "hsl(48, 33%, 97%)",
      "hsl(53, 29%, 95%)",
      "hsl(222, 25%, 10%)",
      "hsl(222, 72%, 47%)",
      "#14734d",
    ],
  },
  {
    title: "Documentation / Dark",
    description: "Neutral graphite, cool blue and semantic feedback colors.",
    colors: [
      "hsl(220, 15%, 9%)",
      "hsl(220, 10%, 11%)",
      "hsl(220, 20%, 92%)",
      "hsl(222, 85%, 72%)",
      "#9ce7ba",
    ],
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
        <p className="text-xs font-medium text-primary">Milestone 14 / Design system</p>
        <h1 className="mb-3 mt-2 text-3xl font-bold tracking-tight">Documentation design system</h1>
        <p className="max-w-[700px] text-[15px] leading-[1.65] text-muted-foreground">
          A calm reading surface, clear navigation and reusable documentation components. All
          controls follow the shared light and dark theme tokens.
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
          <h2 className="mb-3 mt-3 text-2xl font-semibold tracking-tight">Understand the why.</h2>
          <p className="mb-3 text-[13px] leading-relaxed text-muted-foreground">
            Sans-serif headings, clear body text and readable monospace code. Long lessons retain a
            comfortable reading width.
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
            Theme-aware code examples with an accessible scroll viewport and copy controls.
          </p>
          <CodeBlock
            filename="closures.js"
            code={
              "function createCounter() {\n  let count = 0;\n  return () => ++count;\n}\n\nconst next = createCounter();\nconsole.log(next()); // 1"
            }
          />
        </Panel>
      </section>
      <div className="mt-10">
        <DocumentationDemo />
      </div>
      <footer className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-[11px] text-muted-foreground">
        <span>Milestone 14 · Documentation design system</span>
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
