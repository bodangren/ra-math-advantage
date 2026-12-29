import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { ObjectiveStates, type ObjectiveRow } from "@/components/courses/ObjectiveStates";

const objective: ObjectiveRow = {
  name: "Graph points in space",
  lessons: ["4.3"],
  state: "not enough evidence",
  results: 12,
  needed: 12,
};

it("shows missing answers separately from errors, even after 12 answers", () => {
  const skills = [
    { title: "Plot a midpoint", results: 0 },
    { title: "Read the axes", results: 1, lastCorrect: true },
    { title: "Find a distance", results: 11, lastCorrect: false },
  ];
  render(<ObjectiveStates rows={[{ ...objective, skills }]} />);
  expect(screen.getByText("Not enough evidence")).toBeVisible();
  expect(screen.getByText("Plot a midpoint")).not.toBeVisible();
  fireEvent.click(screen.getByText("Skills"));
  const list = screen.getByRole("list", { name: "Skills for Graph points in space" });
  const [missing, partial, missed] = within(list).getAllByRole("listitem");
  expect(missing).toHaveTextContent("Plot a midpoint");
  expect(missing).toHaveTextContent("0 independent answers · 2 more needed");
  expect(missing).not.toHaveTextContent(/correction/i);
  expect(partial).toHaveTextContent("1 independent answer · 1 more needed");
  expect(missed).toHaveTextContent("11 independent answers · Last answer needs correction");
  expect(list).not.toHaveTextContent(/mastered|grade|score|%/i);
});

it("keeps the objective summary when skill details are unavailable", () => {
  const { rerender } = render(<ObjectiveStates rows={[objective]} />);
  expect(screen.getByText("Lesson 4.3 · 12 independent answers")).toBeVisible();
  expect(screen.queryByText("Skills")).toBeNull();
  rerender(<ObjectiveStates rows={[{ ...objective, skills: [] }]} />);
  expect(screen.queryByText("Skills")).toBeNull();
});
