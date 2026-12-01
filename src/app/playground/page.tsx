import { publicMetadata } from "@/lib/site-metadata";
import { Breadcrumb, CoreFooter } from "@/components/learning/core-ui";
import { CodingChallenge } from "@/components/learning/coding-challenge";
import { CodePlayground } from "@/components/learning/code-playground";
import { EngineeringLabs } from "@/components/learning/engineering-labs";
import { ArrowDownRight, CodeXml, FlaskConical, SquareTerminal } from "lucide-react";

export const metadata = publicMetadata(
  "/playground",
  "Coding lab",
  "Practice frontend engineering with tested JavaScript challenges, a free code editor and interactive handbook experiments.",
);

const starter = [
  "// Change the numbers and run the code.",
  "const numbers = [1, 2, 3];",
  "const doubled = numbers.map((number) => number * 2);",
  "",
  "console.log(doubled);",
].join("\n");

const sections = [
  {
    href: "#arrays",
    title: "Coding challenges",
    description: "Solve a problem and run its test cases.",
    Icon: SquareTerminal,
  },
  {
    href: "#experiments",
    title: "Code playground",
    description: "Write your own JavaScript and inspect the output.",
    Icon: CodeXml,
  },
  {
    href: "#labs",
    title: "Engineering labs",
    description: "Explore interactive experiments from the handbook.",
    Icon: FlaskConical,
  },
];

export default function PlaygroundPage() {
  return (
    <div className="doc-study-page doc-practice-page doc-coding-lab">
      <Breadcrumb area="Practice" title="Coding lab" />
      <header className="doc-study-header">
        <h1>Coding lab</h1>
        <p>
          Practice what you learn. Solve problems, experiment with code, and investigate how
          frontend systems behave.
        </p>
        <nav className="doc-lab-index" aria-label="Practice sections">
          {sections.map(({ href, title, description, Icon }) => (
            <a key={href} href={href}>
              <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
              <ArrowDownRight size={15} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </header>
      <CodingChallenge />
      <section className="doc-lab-section" id="experiments" aria-labelledby="scratchpad-title">
        <div className="doc-section-heading">
          <h2 id="scratchpad-title">Code playground</h2>
          <span className="doc-quiet-label">JavaScript</span>
        </div>
        <p className="doc-practice-intro">
          Edit the code, select Run code, and read the console output below. Use console.log() to
          inspect values, and Reset to restore the starting example.
        </p>
        <CodePlayground
          initialCode={starter}
          filename="scratchpad.js"
          title="JavaScript scratchpad"
        />
      </section>
      <EngineeringLabs />
      <CoreFooter
        note="Practice exercises run locally in your browser."
        href="/interviews"
        label="Practice interviews"
      />
    </div>
  );
}
