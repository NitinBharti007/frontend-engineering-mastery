import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { Progress } from "@/components/ui/progress";
import { ChapterCompletion } from "@/components/learning/chapter-completion";
import { PracticeChallenge } from "@/components/learning/coding-challenge";
import { challengeModes, challengeSpecs } from "@/lib/practice-model";
import { CurriculumRoadmap } from "@/components/learning/curriculum-roadmap";
import { Tabs } from "@/components/learning/documentation-tabs";
import { KnowledgeCheck, StepVisualizer } from "@/components/learning/mdx-interactions";
import { learningSync } from "@/lib/learning-sync";

beforeEach(() => learningSync.guest());
describe("learning components", () => {
  it("clamps progress to an accessible percentage", () => {
    const { rerender } = render(<Progress label="Completion" value={140} />);
    expect(screen.getByRole("progressbar", { name: "Completion" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    rerender(<Progress label="Completion" value={NaN} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
  it("toggles chapter completion and persists locally", async () => {
    const user = userEvent.setup();
    render(<ChapterCompletion id="01.01" />);
    await user.click(screen.getByRole("button", { name: "Mark chapter complete" }));
    expect(screen.getByRole("button", { name: "Chapter completed" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(localStorage.getItem("fem-learning-progress-v1")).toContain("01.01");
    await user.click(screen.getByRole("button", { name: "Chapter completed" }));
    expect(screen.getByRole("button", { name: "Mark chapter complete" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
  it("persists study track selection", async () => {
    const user = userEvent.setup();
    render(<CurriculumRoadmap />);
    const standard = screen.getByRole("button", { name: /Standard/ });
    await user.click(standard);
    expect(standard).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem("fem-learning-track")).toBe("standard");
  });
  it("switches documentation tabs by keyboard without discarding panel state", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        label="Request examples"
        items={[
          { label: "JavaScript", content: <input aria-label="Example input" defaultValue="one" /> },
          { label: "TypeScript", content: <p>Typed request</p> },
        ]}
      />,
    );
    const js = screen.getByRole("tab", { name: "JavaScript" });
    await user.click(js);
    const input = screen.getByRole("textbox", { name: "Example input" });
    await user.type(input, " two");
    await user.click(js);
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "TypeScript" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Typed request");
    await user.keyboard("{Home}");
    expect(js).toHaveFocus();
    expect(input).toHaveValue("one two");
  });
  for (const mode of challengeModes) {
    it("retains the reusable challenge controls for " + mode, async () => {
      const user = userEvent.setup();
      const spec = challengeSpecs[mode];
      render(<PracticeChallenge mode={mode} />);
      const editor = within(screen.getByRole("region", { name: "Challenge editor" }));
      const input = editor.getByRole("textbox");
      expect(input).toHaveValue(spec.starter);
      await user.click(screen.getByText("Hint 1", { exact: true }));
      expect(screen.getByText(spec.hints[0])).toBeVisible();
      await user.click(screen.getByText("Reveal a reference solution"));
      await user.click(screen.getByRole("button", { name: "Load into editor" }));
      expect(input).toHaveValue(spec.solution);
      await user.click(editor.getByRole("button", { name: /^Reset$/ }));
      expect(input).toHaveValue(spec.starter);
      expect(editor.getByText("Not run", { exact: true })).toHaveAttribute("role", "status");
    });
  }
  it("records only correct quiz completion and resets selection", async () => {
    const user = userEvent.setup();
    render(
      <KnowledgeCheck
        activityId="quiz.example"
        question="Pick B"
        options={["A", "B"]}
        correct={1}
        explanation="B is right."
      />,
    );
    const submit = screen.getByRole("button", { name: "Check answer" });
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "A" }));
    await user.click(submit);
    expect(screen.getByRole("status")).toHaveTextContent("Not quite");
    expect(screen.queryByText("Previously correct")).not.toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "B" }));
    await user.click(submit);
    expect(screen.getByText("Previously correct")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(submit).toBeDisabled();
  });
  it("navigates a step trace and respects bounds", async () => {
    const user = userEvent.setup();
    render(
      <StepVisualizer
        title="Trace"
        steps={[
          { title: "Start", description: "First state" },
          { title: "Finish", description: "Last state" },
        ]}
      />,
    );
    const panel = within(screen.getByRole("region", { name: "Trace" }));
    expect(panel.getByRole("button", { name: "Previous" })).toBeDisabled();
    await user.click(panel.getByRole("button", { name: /^Next step/ }));
    expect(panel.getByText("Last state")).toBeInTheDocument();
    expect(panel.getByRole("button", { name: /^Next step/ })).toBeDisabled();
    await user.click(panel.getByRole("button", { name: "Reset" }));
    expect(panel.getByText("First state")).toBeInTheDocument();
  });
});
