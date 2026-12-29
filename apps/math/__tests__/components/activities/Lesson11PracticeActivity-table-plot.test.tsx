import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { lesson11Examples } from "@/curriculum/im3/lesson-1-1-revised";
import { lesson17Examples } from "@/curriculum/im3/lesson-1-7-revised";
import { lesson51Examples } from "@/curriculum/im3/lesson-5-1-revised";
import { lesson46Examples } from "@/curriculum/im3/lesson-4-6-revised";
import { lesson53Examples } from "@/curriculum/im3/lesson-5-3-revised";
import { lesson63Examples } from "@/curriculum/im3/lesson-6-3-revised";
import {
  LESSON11_COMPONENT,
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

vi.mock("@math-platform/activity-components/graphing", () => ({
  GraphingCanvas: ({ onPointAdd }: { onPointAdd?: (point: { x: number; y: number }) => void }) =>
    onPointAdd && (
      <button type="button" onClick={() => onPointAdd({ x: 2, y: -1 })}>
        Plot (2, -1)
      </button>
    ),
}));

function expectMathKeyboard(label: string) {
  const field = screen.getByRole("textbox", { name: label });
  expect(field).toHaveAttribute("inputmode", "text");
  expect(field).toHaveAttribute("autocapitalize", "none");
  expect(field).toHaveAttribute("autocorrect", "off");
  expect(field).toHaveAttribute("spellcheck", "false");
}

it("grades the student's rounded coordinates without replacing the submitted values", async () => {
  const props = publicLesson11Practice(lesson51Examples[5].independent);
  const submit = vi.fn();
  render(
    <Lesson11PracticeActivity
      activityId="lesson-5-1-6"
      mode="practice"
      {...props}
      onSubmit={submit}
    />,
  );
  function enter(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  const outputs = ["2.25", "1.5", "1", "0.67", "0.44"];
  const values = [
    "(2/3)^x",
    ...outputs.map((v) => (v === "0.67" ? "67÷100" : v)),
    "all real numbers",
    "y>0",
    "(0,1)",
    "y=0",
    "increases without bound",
    "approaches 0",
  ];
  props.fields!.forEach((field, i) => enter(field.label, values[i]));
  expectMathKeyboard("x-coordinate");
  expectMathKeyboard("y-coordinate");
  enter("x-coordinate", "y=-2");
  enter("y-coordinate", "2.25");
  expect(screen.getByRole("button", { name: "Plot point" })).toBeDisabled();
  enter("x-coordinate", "x=-2");
  enter("y-coordinate", "x=2.25");
  expect(screen.getByRole("button", { name: "Plot point" })).toBeDisabled();
  enter("x-coordinate", "-4÷2");
  enter("y-coordinate", "y=9÷4");
  expect(screen.getByRole("button", { name: "Plot point" })).toBeEnabled();
  outputs.forEach((value, i) => {
    enter("x-coordinate", i === 0 ? "-4/2" : String(i - 2));
    enter("y-coordinate", i === 0 ? "y=9/4" : value);
    fireEvent.click(screen.getByRole("button", { name: "Plot point" }));
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(await screen.findByText("Responses submitted.")).toBeVisible();
  const payload = submit.mock.calls[0][0];
  expect(payload.answers.plot[0]).toEqual({ x: -2, y: 2.25 });
  expect(payload.answers.plot.slice(-2)).toEqual([
    { x: 1, y: 0.67 },
    { x: 2, y: 0.44 },
  ]);
  const grade = gradeServerOwnedSubmission(
    {
      id: "lesson-5-1-6",
      stableActivityId: "math.im3.lesson.5.1.example-6.independent",
      componentKey: LESSON11_COMPONENT,
      props: { ...props },
    },
    payload,
  );
  expect(grade).toMatchObject({ score: 13, maxScore: 13 });
  expect(grade.submissionData.answers.plot).toEqual(payload.answers.plot);
});

it("explains the whole number restriction before the student enters offsets", () => {
  render(
    <Lesson11PracticeActivity
      activityId="graph"
      mode="guided"
      {...publicLesson11Practice(lesson11Examples[0].guided)}
    />,
  );
  expect(
    screen.getByRole("group", { name: /two different integer offsets from 1 to 3/i }),
  ).toBeVisible();
});

it.each(["inputs", "table", "plot", "shade-side"])(
  "returns the student to %s when earlier work is correct",
  async (partId) => {
    const inequality = partId === "shade-side";
    const task = (inequality ? lesson17Examples : lesson11Examples)[0].independent;
    const x = ["1", "2", "3", "4", "5"];
    const y = ["0", "3", "4", "3", "0"];
    const answers = inequality
      ? {
          "boundary-style": "solid",
          "test-x": "0",
          "test-y": "0",
          "test-value": "-3",
          "test-satisfies": "true",
          "shade-side": "below",
          plot: task.graph!.expectedPoints,
        }
      : {
          axis: "3",
          vertex: "(3,4)",
          domain: "R",
          range: "y<=4",
          offsets: ["1", "2"],
          inputs: partId === "inputs" ? ["0", ...x.slice(1)] : x,
          table: partId === "table" ? ["1", ...y.slice(1)] : y,
          plot: x.map((input, i) => ({
            x: Number(input),
            y: partId === "plot" && !i ? 1 : Number(y[i]),
          })),
        };
    const parts = gradeLesson11Practice(task, answers, true);
    expect(parts.find((p) => !p.isCorrect)?.partId).toBe(partId);
    const receipt = {
      answers,
      parts,
      score: parts.filter((p) => p.isCorrect).length,
      maxScore: parts.length,
    };
    const load = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({ receipt }));
    try {
      const submit = vi.fn();
      render(
        <Lesson11PracticeActivity
          activityId="graph"
          mode="practice"
          {...publicLesson11Practice(task)}
          onSubmissionRestored={vi.fn()}
          onSubmit={submit}
        />,
      );
      fireEvent.click(await screen.findByRole("button", { name: "Correct my answers" }));
      if (inequality) expect(screen.getByRole("radio", { name: "Below" })).toHaveFocus();
      else if (partId === "plot") {
        expect(screen.getByRole("figure")).toHaveFocus();
        expect(screen.getByText("5 of 5 points plotted")).toBeVisible();
      } else
        expect(
          screen.getByLabelText(partId === "inputs" ? "Input x for row 1" : "Output for row 1"),
        ).toHaveFocus();
      expect(submit).not.toHaveBeenCalled();
    } finally {
      load.mockRestore();
    }
  },
);

it("keeps the student's independent pairs and graph together when correcting the axis", async () => {
  const props = publicLesson11Practice(lesson11Examples[0].independent);
  const x = ["1", "2", "3", "4", "5"];
  const y = ["0", "3", "4", "3", "0"];
  const answers = {
    axis: "2",
    vertex: "(3,4)",
    domain: "R",
    range: "y<=4",
    offsets: ["1", "2"],
    inputs: x,
    table: y,
    plot: x.map((input, i) => ({ x: Number(input), y: Number(y[i]) })),
  };
  const receipt = {
    score: 4,
    maxScore: 8,
    answers,
    parts: ["axis", "vertex", "domain", "range", "inputs", "offsets", "table", "plot"].map(
      (partId) => ({
        partId,
        isCorrect: !["axis", "inputs", "table", "plot"].includes(partId),
      }),
    ),
  };
  const load = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({ receipt }));
  const submit = vi.fn();
  try {
    render(
      <Lesson11PracticeActivity
        activityId="graph"
        mode="practice"
        {...props}
        onSubmissionRestored={vi.fn()}
        onSubmit={submit}
      />,
    );
    const correct = await screen.findByRole("button", { name: "Correct my answers" });
    expect(screen.getAllByText("No credit. Check the axis first.")).toHaveLength(3);
    expect(screen.getAllByText("Not correct")).toHaveLength(1);
    fireEvent.click(correct);
    const change = (name: string, value: string) =>
      fireEvent.change(screen.getByLabelText(name), { target: { value } });
    change("Axis of symmetry", "3");
    change("Offset 2", "3");
    change("Offset 2", "2");
    x.forEach((input, i) => {
      expect(screen.getByLabelText("Input x for row " + (i + 1))).toHaveValue(input);
      expect(screen.getByLabelText("Output for row " + (i + 1))).toHaveValue(y[i]);
    });
    change("Output for row 2", "3.0");
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Responses submitted.")).toBeVisible();
    const payload = submit.mock.calls[0][0];
    expect(payload.answers).toEqual({ ...answers, axis: "3", table: ["0", "3.0", "4", "3", "0"] });
    const grade = gradeServerOwnedSubmission(
      {
        id: "graph",
        stableActivityId: "math.im3.lesson.1.1.example-1.independent",
        componentKey: LESSON11_COMPONENT,
        props: { ...props },
      },
      payload,
    );
    expect(grade).toMatchObject({ score: 8, maxScore: 8 });
  } finally {
    load.mockRestore();
  }
});

it.each(["guided", "independent"] as const)(
  "compares a plotted point with the student's table only in Guided practice (%s)",
  (task) => {
    const guided = task === "guided";
    const submit = vi.fn();
    render(
      <Lesson11PracticeActivity
        activityId="graph"
        mode={guided ? "guided" : "practice"}
        {...publicLesson11Practice(lesson11Examples[0][task])}
        onSubmit={submit}
      />,
    );
    const enter = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    enter("Axis of symmetry", guided ? "2" : "3");
    enter("Offset 1", "1");
    enter("Offset 2", "2");
    expectMathKeyboard("Axis of symmetry");
    if (!guided) {
      expectMathKeyboard("Input x for row 2");
      enter("Input x for row 2", "4/2");
    }
    const output = guided ? "Output at x = 2" : "Output for row 2";
    expectMathKeyboard(output);
    enter(output, guided ? "-3" : "3");
    expect(screen.getByLabelText(output)).toHaveValue(guided ? "-3" : "3");
    fireEvent.click(screen.getByRole("button", { name: "Plot (2, -1)" }));
    expect(screen.getByText("1 of 5 points plotted")).toBeVisible();
    const mismatch = /Check the y-coordinate .*your table/i;
    const match = /match(?:es)? your table/i;
    if (guided) expect(screen.getByText(mismatch)).toBeVisible();
    else expect(screen.queryByText(mismatch)).toBeNull();
    expect(screen.queryByText(match)).toBeNull();
    enter(output, "-2÷2");
    expect(screen.queryByText(mismatch)).toBeNull();
    if (guided) expect(screen.getByText(match)).toBeVisible();
    else expect(screen.queryByText(match)).toBeNull();
    expect(submit).not.toHaveBeenCalled();
  },
);

it("keeps guided outputs with their displayed x values when the axis changes", () => {
  render(
    <Lesson11PracticeActivity
      activityId="guided"
      mode="guided"
      {...publicLesson11Practice(lesson11Examples[0].guided)}
    />,
  );
  const change = (name: string, value: string) =>
    fireEvent.change(screen.getByLabelText(name), { target: { value } });
  change("Axis of symmetry", "1");
  change("Offset 1", "1");
  change("Offset 2", "2");
  change("Output at x = 2", "-3");
  change("Axis of symmetry", "2");
  expect(screen.getByLabelText("Output at x = 2")).toHaveValue("-3");
  expect(screen.getByLabelText("Output at x = 3")).toHaveValue("");
});

it.each([
  {
    id: "lesson-4-6-6",
    task: lesson46Examples[5].independent,
    rule: ["First function rule", "sqrt(n+8)"],
    other: ["Second function rule", "sqrt(4n-9)"],
    bounds: ["5", "6"],
    missing: "Enter the radical function rules first.",
  },
  {
    id: "lesson-5-3-4",
    task: lesson53Examples[3].independent,
    rule: ["Exponential function rule", "y=(2/3)e^(x+1)-6"],
    other: ["Target function rule", "y=-11/2"],
    bounds: ["-2", "-1"],
    missing: "Enter a valid exponential rule first.",
  },
  {
    id: "lesson-6-3-6",
    task: lesson63Examples[5].independent,
    rule: ["Logarithmic rule", "y=log_9(x+2)"],
    other: ["Horizontal target rule", "y=1.3"],
    bounds: ["15", "16"],
    missing: "Enter a valid logarithmic rule first.",
  },
])(
  "clears the crossing when either rule changes in $id",
  ({ id, task, rule, other, bounds, missing }) => {
    const props = publicLesson11Practice(task);
    render(
      <Lesson11PracticeActivity activityId={id} mode="practice" {...props} onSubmit={vi.fn()} />,
    );
    function enter(label: string, value: string) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    function mark(message: string) {
      fireEvent.click(screen.getByRole("button", { name: "Mark crossing on graph" }));
      expect(screen.getByText(message)).toBeVisible();
    }
    for (const bound of ["Lower x-bound", "Upper x-bound"]) {
      const field = screen.getByRole("spinbutton", { name: bound });
      expect(field).not.toHaveAttribute("inputmode", "decimal");
      expect(field).toHaveAttribute("step", "any");
    }
    mark(missing);
    enter(rule[0], rule[1]);
    if (task.graph?.horizontalTargetField) mark("Enter a valid target value first.");
    enter(other[0], other[1]);
    mark("Enter finite lower and upper x-bounds in order and inside the graph domain.");
    enter("Upper x-bound", bounds[1]);
    if (task.graph?.logarithmicFunctions) {
      enter("Lower x-bound", "-2");
      mark("Both bounds must be to the right of the vertical asymptote.");
    }
    enter("Lower x-bound", bounds[0]);
    mark("Crossing marked on the graph.");
    if (rule[1].startsWith("y=")) {
      enter(rule[0], rule[1].slice(2) + "=y");
      enter(other[0], other[1].slice(2) + "=y");
      mark("Crossing marked on the graph.");
      enter(rule[0], rule[1].slice(2) + "=f(x)");
      mark("Crossing marked on the graph.");
    }
    for (const [label, value] of [rule, other]) {
      expect(screen.getByText(/^1 .*points plotted$/)).toBeVisible();
      enter(label, "");
      expect(screen.getByText(/^0 .*points plotted$/)).toBeVisible();
      expect(screen.queryByText("Crossing marked on the graph.")).toBeNull();
      enter(label, value);
      mark("Crossing marked on the graph.");
    }
  },
);
