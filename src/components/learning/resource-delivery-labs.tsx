"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  bundlePlan,
  bundleTrace,
  compressionPlan,
  mediaPlan,
  resourceSchedule,
  scalePlan,
  compressionTrace,
  edgeTrace,
  mediaTrace,
  priorityTrace,
  releaseTrace,
  scaleTrace,
  transportTrace,
  type BundlePolicy,
  type EdgePolicy,
  type Encoding,
  type Frame,
  type MediaCase,
  type PriorityPolicy,
  type ReleasePolicy,
  type ScalePolicy,
  type Transport,
} from "@/lib/resource-delivery-lab";
import { StoryBeat, StoryProgress } from "./learning-story";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";

function DeliveryWorkshop<T extends string>({
  label,
  title,
  instructions,
  choices,
  build,
  person,
  compare,
}: {
  label: string;
  title: string;
  instructions: string;
  choices: readonly (readonly [T, string])[];
  build: (policy: T) => Frame[];
  person: "asha" | "ravi";
  compare?: (policy: T) => string;
}) {
  const [policy, setPolicy] = useState<T>(choices[0][0]);
  const [step, setStep] = useState(0);
  const frames = build(policy);
  const current = frames[step];
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={label}>
      <div className="story-mission">
        <span className="eyebrow">Resource delivery · Guided simulation</span>
        <strong>{title}</strong>
        <p>{instructions}</p>
      </div>
      <div className="story-choice-grid" role="group" aria-label="Choose a strategy">
        {choices.map(([id, text]) => (
          <button
            key={id}
            type="button"
            className={secondary}
            aria-pressed={policy === id}
            onClick={() => {
              setPolicy(id);
              setStep(0);
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <StoryProgress current={step} labels={frames.map((item) => item.label)} />
      <StoryBeat person={person} pose={current.mood} quote={current.detail} />
      <div className="web-flow-detail">
        {current.nodes.map((view) => (
          <div key={view.name} className="min-w-0">
            <div className="architecture-provider-node">
              <strong>{view.name}</strong>
              {view.lines.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
            {view.arrow && (
              <div className="architecture-provider-arrow">
                {view.arrow === "down" ? (
                  <ArrowDown size={20} aria-hidden="true" />
                ) : (
                  <ArrowUp size={20} aria-hidden="true" />
                )}
                <span>{view.message}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      {current.bars && (
        <div className="architecture-provider-node">
          <strong>Compare the modeled values</strong>
          {current.bars.map((bar) => (
            <div key={bar.label}>
              <p>
                {bar.label} · {bar.caption}
              </p>
              <svg
                viewBox="0 0 300 14"
                style={{ width: "100%", display: "block" }}
                aria-hidden="true"
              >
                <rect
                  x="0"
                  y="2"
                  width="300"
                  height="10"
                  rx="3"
                  fill="currentColor"
                  opacity=".08"
                />
                <rect
                  x={((bar.start ?? 0) / bar.max) * 300}
                  y="2"
                  width={(bar.value / bar.max) * 300}
                  height="10"
                  rx="3"
                  fill={
                    bar.tone === "important"
                      ? "#328779"
                      : bar.tone === "optional"
                        ? "#a96e2e"
                        : "#6b84aa"
                  }
                />
              </svg>
            </div>
          ))}
        </div>
      )}
      <div className="story-insight" role="status">
        <strong>{current.status}</strong>
        <p>{current.detail}</p>
      </div>
      {compare && step > 0 && (
        <div className="architecture-provider-node">
          <strong>Compare modeled strategies</strong>
          {choices.map(([id, name]) => (
            <p key={id}>
              {name}: {compare(id)}
              {id === policy ? " (selected)" : ""}
            </p>
          ))}
        </div>
      )}
      <div className="story-action-row">
        <button
          type="button"
          className={secondary}
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          Previous step
        </button>
        <button type="button" className={secondary} onClick={() => setStep(0)}>
          Reset
        </button>
        <button
          type="button"
          className={primary}
          disabled={step === frames.length - 1}
          onClick={() => setStep(step + 1)}
        >
          Next step
        </button>
      </div>
    </section>
  );
}

export function EdgeDeliveryLab() {
  return (
    <DeliveryWorkshop<EdgePolicy>
      label="Edge delivery lab"
      title="Deliver a public image to two shoppers"
      instructions="Predict origin reads. Follow both visitors. Compare forwarding, fresh cache, expired cache and private task responses."
      choices={[
        ["forward", "Forward every request"],
        ["fresh", "Fresh public cache"],
        ["expired", "Expired public entry"],
        ["private", "Private task response"],
      ]}
      build={edgeTrace}
      person="asha"
    />
  );
}

export function TransportDeliveryLab() {
  return (
    <DeliveryWorkshop<Transport>
      label="Transport delivery lab"
      title="Watch three resources share a connection when image data is lost"
      instructions="Step to Other stream and compare the script. Each case uses one open connection. HTTP/1.1 can use other connections; congestion still affects HTTP/3."
      choices={[
        ["h1", "HTTP/1.1"],
        ["h2", "HTTP/2"],
        ["h3", "HTTP/3"],
      ]}
      build={transportTrace}
      person="ravi"
    />
  );
}

export function CompressionDeliveryLab() {
  return (
    <DeliveryWorkshop<Encoding>
      label="Compression delivery lab"
      title="Send the same document with fewer bytes"
      instructions="Choose an encoding, predict transfer time on a 2 Mbit/s link, then decode. Sizes are fictional."
      choices={[
        ["identity", "No compression"],
        ["gzip", "Gzip"],
        ["br", "Brotli"],
      ]}
      build={compressionTrace}
      compare={(policy) => {
        const plan = compressionPlan(policy);
        return plan.deliveredKiB + " KiB · " + plan.ms + " ms transfer";
      }}
      person="asha"
    />
  );
}

export function BundleGraphLab() {
  return (
    <DeliveryWorkshop<BundlePolicy>
      label="Bundle graph lab"
      title="Ship the board without unnecessary editor code"
      instructions="Inspect the module graph. Compare unused code removal, deferred editor and incorrect theme removal. Advance to Editor to see the later cost. Sizes exclude runtime and compression."
      choices={[
        ["full", "Include all modules"],
        ["shake", "Remove unused code"],
        ["split", "Split editor route"],
        ["unsafe", "Incorrect side-effect removal"],
      ]}
      build={bundleTrace}
      compare={(policy) => {
        const plan = bundlePlan(policy);
        return (
          plan.initial +
          " KiB initial · " +
          plan.later +
          " KiB deferred · " +
          (plan.styled ? "Theme retained" : "Theme missing")
        );
      }}
      person="ravi"
    />
  );
}

export function ResourcePriorityLab() {
  return (
    <DeliveryWorkshop<PriorityPolicy>
      label="Resource priority lab"
      title="Deliver the current product before optional work"
      instructions="Predict when the image finishes in a one-transfer-slot model. Compare optional work first, current page first and early prefetch. Timings are fictional."
      choices={[
        ["competing", "Optional work first"],
        ["critical", "Current page first"],
        ["overprefetch", "Prefetch too early"],
      ]}
      build={priorityTrace}
      compare={(policy) => {
        const plan = resourceSchedule(policy);
        return (
          "Main image ready at " +
          plan.heroReady +
          " ms · " +
          plan.unused +
          " KiB optional next-page transfer"
        );
      }}
      person="asha"
    />
  );
}

export function MediaDeliveryLab() {
  return (
    <DeliveryWorkshop<MediaCase>
      label="Media delivery lab"
      title="Choose a useful image and readable font for each screen"
      instructions="Compare oversized and responsive files for phone and desktop. Select the optimized phone font. No media is actually downloaded."
      choices={[
        ["original", "Original large image"],
        ["phone1", "Phone · 1× density"],
        ["phone2", "Phone · 2× density"],
        ["desktop", "Desktop · 2× density"],
        ["optimized", "Phone · image and font optimized"],
      ]}
      build={mediaTrace}
      compare={(policy) => {
        const plan = mediaPlan(policy);
        return plan.image.width + "px image · " + plan.total + " KiB image and font";
      }}
      person="asha"
    />
  );
}

export function AssetReleaseLab() {
  return (
    <DeliveryWorkshop<ReleasePolicy>
      label="Asset release lab"
      title="Keep an open task board working during a deployment"
      instructions="Open release A, publish B, and request the old editor. Compare deleting and retaining old immutable chunks. Follow the guarded recovery."
      choices={[
        ["remove", "Delete old chunks"],
        ["retain", "Retain compatible chunks"],
      ]}
      build={releaseTrace}
      person="ravi"
    />
  );
}

export function DeliveryScaleLab() {
  return (
    <DeliveryWorkshop<ScalePolicy>
      label="Delivery scale lab"
      title="Estimate one million visits without confusing edge and origin traffic"
      instructions="Predict origin reads, then inspect the fictional transfer cost. Optional third-party code is counted separately. No real provider rates."
      choices={[
        ["no-cache", "No shared cache"],
        ["cached", "Cache public assets"],
        ["optimized", "Optimize assets and optional scripts"],
      ]}
      build={scaleTrace}
      compare={(policy) => {
        const plan = scalePlan(policy);
        return (
          plan.originRequests.toLocaleString("en-US") +
          " origin requests · " +
          plan.browserGB.toFixed(2) +
          " GB to browsers"
        );
      }}
      person="ravi"
    />
  );
}
