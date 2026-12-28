import { readFileSync } from "node:fs";
import { createElement } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { earlyChecks } from "@/lib/activities/early-checks";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { authoredPractice, gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

function check(n: number, after: number, values: (number | string)[], root?: number) {
  const task = authoredPractice("3.5", n, "independent");
  if (!task) throw Error("Missing Independent 3.5-" + n);
  const ids = task.fields.map((f) => f.id);
  expect(ids).toHaveLength(values.length);
  const scored = root === undefined ? ids : [...ids, "plot"];
  expect([...scored].sort()).toEqual(Object.keys(earlyChecks["3.5-" + after]).sort());
  const answers: Record<string, unknown> = Object.fromEntries(
    ids.map((id, i) => [id, String(values[i])]),
  );
  if (root !== undefined) answers.plot = [{ x: root, y: 0 }];
  const activityId = `lesson-3-5-${n}-independent`;
  const missed = (changes: Record<string, unknown>) => {
    const result = gradeServerOwnedSubmission(
      {
        id: activityId,
        stableActivityId: `math.im3.lesson.3.5.example-${n}.independent`,
        componentKey: LESSON11_COMPONENT,
        props: {},
      },
      buildPracticeSubmissionEnvelope({
        activityId,
        mode: "independent_practice",
        answers: { ...answers, ...changes },
      }),
    );
    const wrong = result.submissionData.parts.filter((p) => !p.isCorrect);
    expect(result.maxScore).toBe(scored.length);
    expect(result.score).toBe(scored.length - wrong.length);
    return wrong.map((p) => p.partId);
  };
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "999" })).toEqual([id]);
  const props = publicLesson11Practice(task);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|polynomial|expectedPoints)"\s*:/);
  return { missed, props };
}

it.each([
  [6, 5, 3, 7],
  [7, 6, 2, 6],
] as const)("counts each conjugate with multiplicity in 3.5-%i", (n, k, m, total) => {
  const { missed } = check(n, 1, ["x", "x^2+" + k ** 2, 2, 0, k, m, 2, 3, total, m, 4]);
  expect(missed({ "independent-imaginary-magnitude": -k, "independent-nonreal-count": 2 })).toEqual(
    ["independent-imaginary-magnitude", "independent-nonreal-count"],
  );
});

it.each([
  [8, -2, [1, 4, 6, 4], [-2, -4, -4], [1, 2, 2, 0], "x^3+4x^2+6x+4", "x^2+2x+2", "x+2", -1, 1],
  [9, 3, [1, 1, -4, -24], [3, 12, 24], [1, 4, 8, 0], "x^3+x^2-4x-24", "x^2+4x+8", "x-3", -2, 2],
] as const)(
  "uses synthetic substitution and marks the single real crossing for 3.5-%i",
  (n, root, coefficients, products, bottom, f, q, linear, real, imaginary) => {
    const table = [root, ...coefficients, ...products, ...bottom];
    const { missed, props } = check(
      n,
      3,
      [...table, f, q, linear, root, real, imaginary, "negative infinity", "positive infinity"],
      root,
    );
    expect(missed({ plot: [] })).toEqual(["plot"]);
    expect(missed({ plot: [{ x: real, y: 0 }] })).toEqual(["plot"]);
    expect(props.table?.rows.map((row) => row.fieldId)).toEqual(
      props.fields?.slice(0, table.length).map((field) => field.id),
    );
    render(
      createElement(Lesson11PracticeActivity, {
        activityId: "lesson-3-5-" + n,
        mode: "practice",
        ...props,
      }),
    );
    const fields = within(screen.getByRole("table")).getAllByRole("textbox");
    expect(fields).toHaveLength(table.length);
    fields.forEach((field, i) => fireEvent.change(field, { target: { value: String(table[i]) } }));
    const curve = screen.getByLabelText("Polynomial function to graph");
    fireEvent.change(curve, { target: { value: f } });
    const plane = screen.getByRole("application", { name: "Coordinate plane for graphing" });
    expect(plane.querySelector(".function-curve")).not.toBeNull();
    const mark = screen.getByRole("button", { name: "Mark crossing on graph" });
    fireEvent.change(screen.getByLabelText("Lower x-bound"), {
      target: { value: String(root - 1) },
    });
    fireEvent.change(screen.getByLabelText("Upper x-bound"), {
      target: { value: String(root + 1) },
    });
    fireEvent.click(mark);
    expect(screen.getByText("Crossing marked on the graph.")).toBeTruthy();
    expect(plane.querySelectorAll(".point-marker")).toHaveLength(1);
    fireEvent.change(curve, { target: { value: "x^3+1" } });
    expect(plane.querySelectorAll(".point-marker")).toHaveLength(0);
  },
);

it("reads the three zeros from the graph without publishing the equation for 3.5-10", () => {
  const { props, missed } = check(10, 4, ["-2,-1,2", -8, 2, "x+2", "x+1", "x-2", "2x^3+2x^2-8x-8"]);
  expect(missed({ "independent-scale": 1, "independent-expanded": "x^3+x^2-4x-4" })).toEqual([
    "independent-scale",
    "independent-expanded",
  ]);
  expect(props.plot).toBeUndefined();
  expect(props.graph).toBeUndefined();
  render(
    createElement(Lesson11PracticeActivity, {
      activityId: "lesson-3-5-10",
      mode: "practice",
      ...props,
    }),
  );
  const src = screen.getByRole("img", { name: /intercepts/i }).getAttribute("src");
  expect(src).toBe("/im3-lesson-3-5-intercepts.svg");
  const image = readFileSync("public" + src, "utf8");
  expect(image + JSON.stringify(props)).not.toMatch(/x\^3|x³|x\+2/);
  const svg = new DOMParser().parseFromString(image, "image/svg+xml");
  const points = [...svg.querySelectorAll("circle")].map((p) => [
    (Number(p.getAttribute("cx")) - 256) / 72,
    (108 - Number(p.getAttribute("cy"))) / 10,
  ]);
  expect(points).toEqual([
    [-2, 0],
    [-1, 0],
    [2, 0],
    [0, -8],
  ]);
});
