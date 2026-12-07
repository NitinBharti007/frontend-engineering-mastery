import { ArrowDown } from "lucide-react";

type ConceptFlowProps = {
  title: string;
  steps: readonly { label: string; detail: string }[];
  takeaway: string;
};

/** A local, readable concept diagram. No client state or external media is required. */
export function ConceptFlow({ title, steps, takeaway }: ConceptFlowProps) {
  return (
    <figure className="concept-flow">
      <figcaption>
        <span className="eyebrow">Visual explanation</span>
        <strong>{title}</strong>
      </figcaption>
      <ol className="concept-flow-steps" role="list">
        {steps.map(({ label, detail }, index) => (
          <li key={label}>
            <div className="concept-flow-node">
              <span className="concept-flow-number" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <strong>{label}</strong>
                <p>{detail}</p>
              </div>
            </div>
            {index < steps.length - 1 && (
              <ArrowDown className="concept-flow-arrow" size={18} aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
      <p className="concept-flow-takeaway">
        <strong>What to remember:</strong> {takeaway}
      </p>
    </figure>
  );
}
