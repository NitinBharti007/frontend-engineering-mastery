import { CodeBlock } from "@/components/ui/code-block";
import {
  Accordion,
  Accordions,
  Callout,
  Card,
  Cards,
  File,
  FileTree,
  Folder,
  Step,
  Steps,
} from "@/components/learning/documentation-components";
import { Tabs } from "@/components/learning/documentation-tabs";

export function DocumentationDemo() {
  return (
    <section className="min-w-0 max-w-[850px]" aria-label="Documentation components">
      <h2 className="text-xl font-semibold tracking-tight">Documentation components</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The same components are available to every handbook chapter. Try the controls in both
        themes.
      </p>
      <Tabs
        label="Request examples"
        items={[
          {
            label: "JavaScript",
            content: (
              <CodeBlock
                filename="request.js"
                code={
                  'const response = await fetch("/api/tasks");\nconst tasks = await response.json();'
                }
              />
            ),
          },
          {
            label: "TypeScript",
            content: (
              <CodeBlock
                filename="request.ts"
                code={
                  'type Task = { id: string; title: string };\nconst response = await fetch("/api/tasks");\nconst data: unknown = await response.json();'
                }
              />
            ),
          },
        ]}
      />
      <Callout title="Validate external data">
        A successful HTTP response can still contain an invalid payload. Check the shape before
        rendering.
      </Callout>
      <Accordions>
        <Accordion title="Why use a contract?">
          The client and service agree on request inputs, response fields and failure behavior.
        </Accordion>
        <Accordion title="What happens when a field is missing?">
          Reject the invalid response and show a meaningful recovery path.
        </Accordion>
      </Accordions>
      <Steps>
        <Step title="Send the request">Choose the operation and address.</Step>
        <Step title="Read the response">Inspect the status and representation.</Step>
        <Step title="Validate the contract">Accept only data that the client can use.</Step>
      </Steps>
      <FileTree>
        <Folder name="src" defaultOpen>
          <Folder name="services">
            <File name="tasks.ts" />
          </Folder>
          <File name="task-card.tsx" />
        </Folder>
        <File name="package.json" />
      </FileTree>
      <Cards>
        <Card href="/learn" title="Read the handbook">
          Explore published chapters in curriculum order.
        </Card>
        <Card href="/playground" title="Practice in the playground">
          Run examples and test your understanding.
        </Card>
      </Cards>
    </section>
  );
}
