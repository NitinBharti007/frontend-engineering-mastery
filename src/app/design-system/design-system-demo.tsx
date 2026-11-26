"use client";

import { useId, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { Tag } from "@/components/ui/tag";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";

export function DesignSystemDemo() {
  const [completed, setCompleted] = useState(0);
  const [note, setNote] = useState("");
  const inputId = useId();
  return (
    <Panel>
      <h2 className="text-base font-bold tracking-[-.3px]">Interaction and motion</h2>
      <p className="mb-4 mt-2 text-[13px] leading-relaxed text-muted-foreground">
        7–9 px corners, quiet borders, clear focus indicators, short transitions and reduced-motion
        support.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          disabled={completed === 4}
          onClick={() => setCompleted((value) => Math.min(value + 1, 4))}
        >
          Complete step <ArrowRight aria-hidden="true" />
        </Button>
        <Button variant="secondary" onClick={() => setCompleted(0)}>
          <RotateCcw aria-hidden="true" /> Reset
        </Button>
        <Tag variant={completed === 4 ? "success" : "neutral"}>
          {completed === 4 ? "Completed" : "In progress"}
        </Tag>
      </div>
      <div className="mt-4 grid gap-2">
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {completed} of 4 steps completed
        </p>
        <Progress value={completed * 25} label="Sample lesson progress" />
        <label htmlFor={inputId} className="mt-2 text-xs font-semibold">
          Example input
        </label>
        <Input
          id={inputId}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Write a learning note..."
        />
        <p className="text-xs text-muted-foreground">Demo only — your note is not saved.</p>
      </div>
    </Panel>
  );
}
