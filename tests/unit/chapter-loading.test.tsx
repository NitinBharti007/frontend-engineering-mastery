import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ChapterLoading } from "@/components/learning/chapter-loading";

it("announces chapter loading without exposing decorative controls", () => {
  const { container, rerender } = render(<ChapterLoading />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading chapter");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  expect(container.querySelector(".mdx-layout")).toHaveAttribute("aria-hidden", "true");
  rerender(<h1>Chapter ready</h1>);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(screen.getByRole("heading")).toHaveTextContent("Chapter ready");
});
