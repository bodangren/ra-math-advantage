import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { lesson11Examples } from "../../curriculum/im3/lesson-1-1-revised";
import { lesson21Examples } from "../../curriculum/im3/lesson-2-1-revised";
import { gradeServerOwnedSubmission } from "../../lib/activities/server-grading";
import {
  gradeLesson11Practice,
  lesson11ActivityId,
  lesson11TableInputs,
  publicLesson11Practice,
  type Lesson11Practice,
} from "../../lib/activities/lesson-1-1-practice";
import { lesson11PracticePropsSchema } from "../../lib/activities/schemas/lesson-1-1-practice.schema";

const practice: Lesson11Practice = {
  prompt: "Graph the quadratic.",
  fields: [
    { id: "axis", label: "Axis", answer: 2 },
    { id: "range", label: "Range", answer: ["y >= -3", "[-3, infinity)"] },
  ],
  quadraticTable: { a: 1, b: -4, c: 1 },
  graph: { domain: [-6, 6], range: [-5, 10] },
};

describe("Lesson 1-1 practice", () => {
  it("keeps grading keys out of the learner activity", () => {
    expect(publicLesson11Practice(practice)).toEqual({
      prompt: practice.prompt,
      fields: [
        { id: "axis", label: "Axis" },
        { id: "range", label: "Range" },
      ],
      quadraticTable: practice.quadraticTable,
      graph: practice.graph,
      plot: true,
    });
  });

  it("accepts different symmetric inputs and checks the computed table and actual plotted points", () => {
    const findPoints = (offsets: string[]) =>
      lesson11TableInputs("x=2", offsets).map((x) => ({ x, y: x * x - 4 * x + 1 }));
    for (const offsets of [
      ["1", "2"],
      ["3", "2"],
    ]) {
      const points = findPoints(offsets);
      const raw = {
        axis: "x = 2",
        range: "y ≥ −3",
        offsets,
        table: points.map((point) => String(point.y)),
        plot: [...points].reverse(),
      };
      expect(gradeLesson11Practice(practice, raw).every((part) => part.isCorrect)).toBe(true);
      const badPlot = gradeLesson11Practice(practice, { ...raw, plot: points.slice(1) });
      expect(badPlot.find((part) => part.partId === "plot")?.isCorrect).toBe(false);
      const badTable = gradeLesson11Practice(practice, {
        ...raw,
        table: ["4", ...raw.table.slice(1)],
      });
      expect(badTable.find((part) => part.partId === "table")?.isCorrect).toBe(false);
    }
    expect(lesson11TableInputs("2", ["2", "2"])).toEqual([]);
  });

  it("uses the same keyboard forms for the visible table and the scored graph in Lesson 1.1", () => {
    const answers = {
      axis: "ｘ＝４／２",
      vertex: "（２．０，－３．００）",
      domain: "（－∞，＋∞）",
      range: "ｙ⩾－３",
      offsets: ["２", "１"],
      table: ["１", "－２", "－３", "－２", "１"],
      plot: [0, 1, 2, 3, 4].map((x) => ({ x, y: x * x - 4 * x + 1 })),
    };
    expect(lesson11TableInputs(answers.axis, answers.offsets)).toEqual([0, 1, 2, 3, 4]);
    const parts = gradeLesson11Practice(lesson11Examples[0].guided, answers);
    for (const [partId, rawAnswer] of Object.entries(answers)) {
      expect(parts).toContainEqual(expect.objectContaining({ partId, rawAnswer, isCorrect: true }));
    }
  });

  it("uses ÷ in the visible axis, linked inputs and table without changing saved marks", () => {
    const problem = lesson11Examples[0].independent;
    const answers = {
      axis: "x=6÷2",
      vertex: "(3,4)",
      domain: "(-∞,∞)",
      range: "(-∞,4]",
      offsets: ["1", "2"],
      inputs: ["1", "2", "6÷2", "4", "5"],
      table: ["0", "3", "8÷2", "3", "0"],
      plot: [1, 2, 3, 4, 5].map((x) => ({ x, y: -x * x + 6 * x - 5 })),
    };
    expect(lesson11TableInputs(answers.axis, answers.offsets)).toEqual([1, 2, 3, 4, 5]);
    expect(lesson11TableInputs("x=6÷0", answers.offsets)).toEqual([]);
    const parts = gradeLesson11Practice(problem, answers, true);
    for (const [partId, rawAnswer] of Object.entries(answers)) {
      expect(parts).toContainEqual(expect.objectContaining({ partId, rawAnswer, isCorrect: true }));
    }
    const saved = gradeLesson11Practice(problem, answers, true, "divisionSign");
    expect(saved.filter((part) => !part.isCorrect).map((part) => part.partId)).toEqual([
      "axis",
      "inputs",
      "table",
      "plot",
    ]);
    const savedTable = { ...answers, axis: "x=3", inputs: [1, 2, 3, 4, 5] };
    expect(gradeLesson11Practice(problem, savedTable, true, "divisionSign")).toContainEqual(
      expect.objectContaining({ partId: "table", isCorrect: false }),
    );
    const invalid = { ...answers, table: ["0", "3", "8÷0", "3", "0"] };
    expect(gradeLesson11Practice(problem, invalid, true)).toContainEqual(
      expect.objectContaining({ partId: "table", isCorrect: false }),
    );
  });

  it("accepts full-width independent rows and flow limits in Lesson 2.1", () => {
    const answers = {
      axis: "Ｘ＝０",
      "formal-domain": "（－∞，＋∞）",
      "context-domain": "０≦Ｆ",
      range: "Ｒ≧０",
      offsets: ["１", "２"],
      inputs: ["－２", "－１", "０", "１", "２"],
      table: ["１２", "３", "０", "３", "１２"],
      plot: [-2, -1, 0, 1, 2].map((x) => ({ x, y: 3 * x * x })),
    };
    const grade = (table: string[]) =>
      gradeLesson11Practice(lesson21Examples[1].independent, { ...answers, table }, true);
    const parts = grade(answers.table);
    for (const [partId, rawAnswer] of Object.entries(answers)) {
      expect(parts).toContainEqual(expect.objectContaining({ partId, rawAnswer, isCorrect: true }));
    }
    expect(grade(["１ ２", ...answers.table.slice(1)])).toContainEqual(
      expect.objectContaining({ partId: "table", isCorrect: false }),
    );
  });

  it("rejects split numbers and keeps the original rule for saved non-table answers", () => {
    expect(lesson11TableInputs("ｘ＝０ ２", ["１", "２"])).toEqual([]);
    expect(lesson11TableInputs("ｘ＝２", ["０ １", "２"])).toEqual([]);
    expect(lesson11TableInputs("ｘ＝²", ["１", "２"])).toEqual([]);
    const task = { ...practice, quadraticTable: undefined };
    const answers = { axis: "ｘ＝２", range: "ｙ⩾－３" };
    const parts = gradeLesson11Practice(task, answers, false, "keyboard");
    expect(parts.every((part) => !part.isCorrect)).toBe(true);
    expect(gradeLesson11Practice(task, answers).map((part) => part.isCorrect)).toEqual([
      true,
      true,
    ]);
    expect(
      gradeLesson11Practice(task, { axis: "ｙ＝２", range: "ｙ⩽－３" }).map(
        (part) => part.isCorrect,
      ),
    ).toEqual([false, false]);
  });

  it.each(["guided", "independent"] as const)(
    "accepts equivalent vertex and interval notation in the %s quadratic graph",
    (mode) => {
      const problem = lesson11Examples[0][mode];
      const answers =
        mode === "guided"
          ? { vertex: "(2.0, −3.00)", domain: "(−∞, +∞)", range: "[-3, +infinity)" }
          : { vertex: "(3.00, 4.0)", domain: "(-infinity, +infinity)", range: "(-∞, 4]" };
      const parts = gradeLesson11Practice(problem, answers, mode === "independent");
      for (const [partId, rawAnswer] of Object.entries(answers)) {
        expect(parts).toContainEqual(
          expect.objectContaining({ partId, rawAnswer, isCorrect: true }),
        );
      }
    },
  );

  it.each([
    ["vertex", "(−3.0, 2.0)"],
    ["vertex", "(2.0, 3.0)"],
    ["vertex", "(2.01, −3.0)"],
    ["vertex", "(2.0, −3.0, 4)"],
    ["vertex", "(2.0.0, −3.0)"],
    ["vertex", "(2.0, −3.0]"],
    ["domain", "(−∞, −∞)"],
    ["domain", "(−∞, ++∞)"],
    ["domain", "(−∞, +∞]"],
    ["range", "(−3, +∞)"],
    ["range", "[3, +∞)"],
    ["range", "[−3, −∞)"],
  ])("rejects the incorrect %s answer %s", (partId, rawAnswer) => {
    const parts = gradeLesson11Practice(lesson11Examples[0].guided, { [partId]: rawAnswer });
    expect(parts.find((part) => part.partId === partId)?.isCorrect).toBe(false);
  });

  it("keeps polygon sizes public and grades authored vertices in exact order", () => {
    const polygonPractice = {
      prompt: "Plot the original polygon and its inverse.",
      fields: [],
      graph: {
        domain: [-1, 2],
        range: [-1, 2],
        polygonSizes: [3, 3],
        points: [{ x: 99, y: 99 }],
        expectedPoints: [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
          { x: 0, y: 0 },
          { x: 1, y: 1 },
          { x: 0, y: 1 },
        ],
      },
    } satisfies Lesson11Practice;
    const publicProps = publicLesson11Practice(polygonPractice);
    expect(publicProps.graph).toEqual({
      domain: [-1, 2],
      range: [-1, 2],
      polygonSizes: [3, 3],
    });
    expect(JSON.stringify(publicProps)).not.toMatch(/expectedPoints|99/);
    expect(lesson11PracticePropsSchema.safeParse(publicProps).success).toBe(true);
    expect(
      lesson11PracticePropsSchema.safeParse({
        ...publicProps,
        graph: { ...publicProps.graph, polygonSizes: [2, 4] },
      }).success,
    ).toBe(false);

    const expected = polygonPractice.graph.expectedPoints ?? [];
    expect(gradeLesson11Practice(polygonPractice, { plot: expected }).at(-1)?.isCorrect).toBe(true);
    expect(
      gradeLesson11Practice(polygonPractice, {
        plot: [expected[1], expected[0], ...expected.slice(2)],
      }).at(-1)?.isCorrect,
    ).toBe(false);
    expect(() =>
      publicLesson11Practice({
        ...polygonPractice,
        graph: { ...polygonPractice.graph, polygonSizes: [3, 4] },
      }),
    ).toThrow(/Polygon sizes/);
  });
});

for (const example of lesson11Examples) {
  for (const mode of ["guided", "independent"] as const) {
    it(`grades every part for example ${example.number} in ${mode}`, () => {
      const activityId = "test-lesson-11-activity";
      const problem = example[mode];
      const publicProps = publicLesson11Practice(problem) as Record<string, unknown>;
      expect(JSON.stringify(publicProps)).not.toMatch(/"answer"|"expectedPoints"/);
      const answers = Object.fromEntries(
        problem.fields.map(({ id, answer }) => [
          id,
          Array.isArray(answer)
            ? answer[0]
            : typeof answer === "object"
              ? "polynomial" in answer
                ? answer.polynomial
                : answer.value
              : answer,
        ]),
      );
      if (problem.quadraticTable) {
        const { a, b, c } = problem.quadraticTable;
        const offsets = [1, 3];
        const inputs = lesson11TableInputs(answers.axis, offsets);
        const points = inputs.map((x) => ({ x, y: a * x ** 2 + b * x + c }));
        Object.assign(answers, { offsets, inputs, table: points.map(({ y }) => y), plot: points });
      } else if (problem.graph?.expectedPoints) {
        Object.assign(answers, { plot: problem.graph.expectedPoints });
      }
      if (example.number === 3 && mode === "guided") {
        answers.model = "15000 + 400x − 40x²";
      }
      const activity = {
        id: activityId,
        componentKey: "lesson-1-1-practice",
        stableActivityId: lesson11ActivityId(example.number, mode),
        props: publicProps,
      };
      const envelope = buildPracticeSubmissionEnvelope({
        activityId,
        mode: mode === "guided" ? "guided_practice" : "independent_practice",
        answers,
      });
      const grade = gradeServerOwnedSubmission(activity, envelope);
      expect(grade.score).toBe(grade.maxScore);
      expect(grade.maxScore).toBeGreaterThan(2);
      expect(grade.submissionData.status).toBe("graded");
      const wrong = {
        ...envelope,
        answers: {},
        parts: envelope.parts.map((part) => ({ ...part, score: 1 })),
      };
      expect(gradeServerOwnedSubmission(activity, wrong).score).toBe(0);
      expect(() =>
        gradeServerOwnedSubmission(activity, { ...envelope, mode: "worked_example" }),
      ).toThrow();
    });
  }
}
