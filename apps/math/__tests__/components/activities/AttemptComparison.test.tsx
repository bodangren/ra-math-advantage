import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { AttemptComparison } from "@/components/activities/lesson-1-1/AttemptComparison";
import { lesson11Examples } from "@/curriculum/im3/lesson-1-1-revised";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";

const answers = {
  axis: "3",
  vertex: "(3,4)",
  domain: "R",
  range: "y<=4",
  offsets: ["1", "2"],
  inputs: ["1", "2", "3", "4", "5"],
  table: ["0", "3", "4", "3", "0"],
  plot: [1, 2, 3, 4, 5].map((x) => ({ x, y: 4 - (x - 3) ** 2 })),
};

function compare(first: typeof answers, current: typeof answers) {
  const grade = (work: typeof answers) =>
    gradeLesson11Practice(lesson11Examples[0].independent, work, true);
  const before = grade(first);
  const after = grade(current);
  const comparison = {
    attempt: 2,
    firstScore: before.filter((p) => p.isCorrect).length,
    currentScore: after.filter((p) => p.isCorrect).length,
    maxScore: before.length,
    parts: before.flatMap((p, i) =>
      p.isCorrect && after[i].isCorrect
        ? []
        : [
            {
              partId: p.partId,
              label: p.partId,
              firstCorrect: p.isCorrect,
              currentCorrect: after[i].isCorrect,
              firstAnswer: JSON.stringify(p.rawAnswer),
              currentAnswer: JSON.stringify(after[i].rawAnswer),
            },
          ],
    ),
  };
  render(<AttemptComparison comparison={comparison} />);
}

it("explains why the same outputs and points earn credit after correcting one input", () => {
  compare({ ...answers, inputs: ["1", "2", "3", "4", "6"] }, answers);
  expect(screen.getByRole("columnheader", { name: "Attempt 1 · Partly correct" })).toBeVisible();
  expect(screen.getByRole("columnheader", { name: "Attempt 2 · Correct" })).toBeVisible();
  expect(screen.getByRole("row", { name: /^inputs Not correct .* Correct / })).toBeVisible();
  for (const part of ["table", "plot"] as const) {
    const value = JSON.stringify(answers[part]);
    expect(
      screen.getByRole("row", {
        name: part + " No credit. Check the table inputs first. " + value + " Correct " + value,
      }),
    ).toBeVisible();
  }
  expect(screen.getByText(/does not prove mastery/)).toBeVisible();
});

it("checks the axis and offsets separately on each attempt", () => {
  compare({ ...answers, axis: "2" }, { ...answers, offsets: ["1", "1"] });
  for (const label of ["inputs", "table", "plot"]) {
    const row = screen.getByRole("rowheader", { name: label }).closest("tr");
    expect(row).toHaveTextContent(/Check the axis first.*Check the offsets first/);
    expect(row).not.toHaveTextContent(/Not correct/);
  }
});

it("shows a remaining output error after both setup errors are corrected", () => {
  compare(
    { ...answers, axis: "2", offsets: ["1", "1"] },
    { ...answers, table: ["0", "3", "4", "3", "9"] },
  );
  expect(
    screen.getByRole("row", {
      name: /^table No credit. Check the axis and offsets first.*Not correct/,
    }),
  ).toBeVisible();
  expect(
    screen.getByRole("row", { name: /^plot No credit. Check the axis and offsets first.*Correct/ }),
  ).toBeVisible();
});

it("keeps an independent plot mark when a different graph has an axis error", () => {
  const parts = ["axis", "plot"].map((partId) => ({
    partId,
    label: partId,
    firstCorrect: false,
    currentCorrect: true,
    firstAnswer: "before",
    currentAnswer: "after",
  }));
  render(
    <AttemptComparison
      comparison={{ attempt: 2, firstScore: 0, currentScore: 2, maxScore: 2, parts }}
    />,
  );
  expect(screen.getByRole("row", { name: "plot Not correct before Correct after" })).toBeVisible();
});
