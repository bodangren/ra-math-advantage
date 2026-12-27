import { createElement } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import {
  LESSON11_COMPONENT,
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { rationalSteps } from "@/lib/activities/rational-review";
import { lesson11PracticePropsSchema } from "@/lib/activities/schemas/lesson-1-1-practice.schema";
import { authoredPractice, gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

it.each([
  [7, 28, 12, "3/7", ["4", "11/2", "25/4", "13/2"], "27/4"],
  [8, 32, 8, "1/4", ["6", "7", "15/2", "23/3"], "47/6"],
] as const)(
  "scores the algebraic model and four separate counts in 7.4-%i",
  async (n, a, b, zero, costs, atTwelve) => {
    const task = authoredPractice("7.4", n, "independent");
    if (!task) throw Error("Missing cost question 7.4-" + n);
    const props = publicLesson11Practice(task);
    expect(lesson11PracticePropsSchema.safeParse(props).success).toBe(true);
    expect(props.prompt).toContain("\\frac{" + a + "x-" + b + "}{4x}");
    expect(props.prompt).toContain("cents per part");
    expect(props.prompt).toContain("12 parts");
    expect(props.fields?.at(-1)?.label).toBe("Cost at 12 parts (cents per part)");
    expect(JSON.stringify(props)).not.toMatch(/"answer"|"expectedPoints"|Worksheet|#7/);
    const ids = task.fields.map((f) => f.id);
    expect([...ids, "plot"]).toEqual(Object.keys(rationalSteps["7.4-2"]));
    const counts = [1, 2, 4, 6];
    const plot = counts.map((x) => ({ x, y: (a * x - b) / (4 * x) }));
    expect(props.table?.rows).toEqual(
      counts.map((x) => ({ input: String(x), fieldId: "independent-7-table-" + x })),
    );
    expect(props).toMatchObject({
      pointCount: 4,
      graph: {
        discretePoints: true,
        coordinateEntry: true,
        rationalFunctions: [{ fieldId: ids[0], plot: false }],
        axisLabels: ["Parts x", "Cost f(x) (cents per part)"],
      },
    });
    const limit = a / 4;
    const values = [
      "f(x)=" + limit + "-" + b / 4 + "/x",
      "x≠0",
      "positive integers",
      "x=" + zero,
      "none",
      "x=0",
      "y=" + limit,
      String(limit),
      String(limit),
      ...costs,
      atTwelve,
    ];
    const activityId = "lesson-7-4-" + n + "-independent";
    const onSubmit = vi.fn();
    render(
      createElement(Lesson11PracticeActivity, { activityId, mode: "practice", ...props, onSubmit }),
    );
    const plane = screen.getByRole("img", { name: "Coordinate plane for graphing" });
    const table = screen.getByRole("table", { name: "Table of values" });
    expect(within(table).getAllByRole("textbox")).toHaveLength(4);
    const enter = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    task.fields.forEach(({ label }, i) => enter(label, values[i]));
    counts.forEach((x, i) => {
      enter("x-coordinate", String(x));
      enter("y-coordinate", costs[i]);
      fireEvent.click(screen.getByText("Plot point"));
    });
    expect(plane.querySelectorAll(".point-marker")).toHaveLength(4);
    // The algebraic asymptotes remain visible. No curve joins the counts.
    expect(plane.querySelectorAll(".function-curve[stroke-dasharray]")).toHaveLength(2);
    expect(plane.querySelector(".function-curve:not([stroke-dasharray])")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Submit responses" }));
    expect(await screen.findByText("Responses submitted.")).toBeVisible();
    const payload = onSubmit.mock.calls[0][0];
    expect(payload.answers.plot).toEqual(plot);
    const result = gradeServerOwnedSubmission(
      {
        id: activityId,
        stableActivityId: "math.im3.lesson.7.4.example-" + n + ".independent",
        componentKey: LESSON11_COMPONENT,
        props: { ...props },
      },
      payload,
    );
    expect(result).toMatchObject({ score: 15, maxScore: 15 });
    const missed = (patch: Record<string, unknown>) =>
      gradeLesson11Practice(task, { ...payload.answers, ...patch }, true)
        .filter((p) => !p.isCorrect)
        .map((p) => p.partId);
    expect(
      missed({
        [ids[0]]: "(" + a + "x-" + b + ")/(4x)",
        [ids[1]]: "(-∞,0)∪(0,∞)",
        [ids[2]]: "x ∈ ℤ, x ≥ 1",
        [ids[3]]: b / a,
      }),
    ).toEqual([]);
    for (const id of ids) expect(missed({ [id]: "999" })).toEqual([id]);
    expect(missed({ "independent-7-at-6": costs[3] })).toEqual(["independent-7-at-6"]);
    expect(
      missed({ [ids[1]]: "positive integers", [ids[2]]: "x>0", [ids[3]]: 0, [ids[4]]: "(0,0)" }),
    ).toEqual(ids.slice(1, 5));
    expect(missed({ plot: [...plot.slice(0, 3), { x: b / a, y: 0 }] })).toEqual(["plot"]);
    expect(missed({ plot: plot.slice(0, 3) })).toEqual(["plot"]);
  },
);
