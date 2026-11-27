import { publicMetadata } from "@/lib/site-metadata";
import { Breadcrumb, CoreFooter, CoreHeading } from "@/components/learning/core-ui";
import { CodingChallenge } from "@/components/learning/coding-challenge";
import { CodePlayground } from "@/components/learning/code-playground";
import { PredictOutput, StepVisualizer } from "@/components/learning/mdx-interactions";
import { lessonCode } from "@/lib/preview-runner";

export const metadata = publicMetadata(
  "/playground",
  "Coding lab",
  "Practice JavaScript with browser-based coding challenges and interactive execution traces.",
);

export default function PlaygroundPage() {
  return (
    <>
      <Breadcrumb area="Practice" title="Coding lab" />
      <CoreHeading
        eyebrow="Learn by doing / JavaScript"
        title="Make it work. Then make it better."
        description="Build an implementation, test the edge cases and understand the engineering trade-offs. Choose a challenge, trace a program or experiment with your own JavaScript."
      />
      <CodingChallenge />
      <section className="learning-lab-section" id="experiments">
        <div className="core-section-title">
          <h2>Trace and experiment</h2>
        </div>
        <StepVisualizer
          title="Closure execution trace"
          steps={[
            {
              title: "Create",
              description: "Calling createCounter creates a lexical binding for count.",
              code: "let count = 0;",
              state: [
                { label: "count", value: "0" },
                { label: "Output", value: "—" },
              ],
            },
            {
              title: "Return",
              description: "The returned function retains access to the binding.",
              code: "return () => ++count;",
              state: [
                { label: "count", value: "0" },
                { label: "Retained binding", value: "count" },
              ],
            },
            {
              title: "First call",
              description: "The first call increments count and returns 1.",
              code: "console.log(next());",
              state: [
                { label: "count", value: "1" },
                { label: "Output", value: "1" },
              ],
            },
            {
              title: "Second call",
              description: "The same retained binding is updated again.",
              code: "console.log(next());",
              state: [
                { label: "count", value: "2" },
                { label: "Output", value: "1, 2" },
              ],
            },
          ]}
        />
        <PredictOutput
          activityId="prediction.lab.closure"
          code={lessonCode}
          question="What is the output of the two console.log calls?"
          options={["1, then 1", "1, then 2", "0, then 1"]}
          correct={1}
          explanation="Both calls update the same retained count binding."
        />
        <CodePlayground
          initialCode={lessonCode}
          filename="counter.js"
          title="Run and modify the program"
        />
      </section>
      <CoreFooter
        note="Local synchronous JavaScript only · practice evaluator, not a secure grader"
        href="/interviews"
        label="Practice interviews"
      />
    </>
  );
}
