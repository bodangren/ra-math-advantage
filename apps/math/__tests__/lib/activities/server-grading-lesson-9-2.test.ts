import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson92Examples } from "@/curriculum/im3/lesson-9-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

const notes = readFileSync("curriculum/im3/modules/module-9-lesson-2", "utf8");

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-9-2-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.9.2.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId: id,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

describe("Lesson 9.2 trigonometric ratios", () => {
  it("checks exact signed ray ratios before sending a student to tangent practice", () => {
    for (const tangent of [
      "4.4444444444",
      "40.000000001/9",
      "40/9+0.00000000001",
      "40/9...",
      "40/0",
      "40/-9",
    ]) {
      expect(grade(3, "independent", { tangent }).score, tangent).toBe(0);
    }
    for (const tangent of ["(-40)/(-9)", "−40/−9", "80/18", "40/(3*3)", "40/(5+4)", "４０／９"]) {
      expect(grade(3, "independent", { tangent }).score, tangent).toBe(1);
    }
    expect(grade(4, "independent", { tangent: "0.0000000001", cotangent: "0" }).score).toBe(0);
    expect(grade(4, "independent", { tangent: "0/3", cotangent: "undefined" }).score).toBe(2);
    expect(grade(4, "guided", { tangent: "Undefined", cotangent: "0" }).score).toBe(2);
  });

  it("does not join split digits in a trigonometric ratio", () => {
    expect(grade(3, "independent", { sine: "-40 / 41" }).score).toBe(1);
    for (const sine of ["-4 0/41", "-40/4 1", "-4 0/(40+1)"]) {
      expect(grade(3, "independent", { sine }).score).toBe(0);
    }
  });

  it("fixes the triangle scale wherever Example 2 grades an absolute length", () => {
    const { guided, independent } = lesson92Examples[1];
    expect(publicLesson11Practice(guided).prompt).toContain("adjacent leg is $15$ units");
    expect(publicLesson11Practice(independent).prompt).toContain("hypotenuse is $9$ units");

    const correctGuided = {
      opposite: 8,
      adjacent: 15,
      hypotenuse: 17,
      sine: "8/17",
      cosine: "15/17",
      cosecant: "17/8",
      secant: "17/15",
      cotangent: "15/8",
    };
    expect(grade(2, "guided", correctGuided).score).toBe(8);
    expect(
      grade(2, "guided", { ...correctGuided, opposite: 16, adjacent: 30, hypotenuse: 34 }).score,
    ).toBe(5);

    const correctIndependent = {
      adjacent: "√65",
      cosine: "√65/9",
      tangent: "4/√65",
      cosecant: "9/4",
      secant: "9/√65",
      cotangent: "√65/4",
    };
    expect(grade(2, "independent", correctIndependent).score).toBe(6);
    expect(grade(2, "independent", { ...correctIndependent, adjacent: "2√65" }).score).toBe(5);
  });

  it("uses the treetop angle in both observations shown by the worksheet diagram", () => {
    const task = publicLesson11Practice(lesson92Examples[6].independent);
    expect(task.prompt).toContain("two different times");
    expect(task.prompt).toMatch(/both angles.*top of the tree/i);
    const height = 46 / 3;
    const result = grade(7, "independent", {
      "part-a-equation": "cos(13°) = (46/3)/d",
      "part-a-distance": (height / Math.cos((13 * Math.PI) / 180)).toFixed(1),
      "part-b-equation": "tan(58°) = s/(46/3)",
      "part-b-shadow": (height * Math.tan((58 * Math.PI) / 180)).toFixed(1),
    });
    expect(result.score).toBe(4);
    const groundAngle = grade(7, "independent", {
      "part-b-equation": "tan(58°) = (46/3)/s",
      "part-b-shadow": "9.6",
    });
    expect(groundAngle.score).toBe(0);
  });

  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson92Examples) {
      const practice = example[mode];
      const answers: Record<string, unknown> = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      if (practice.graph?.expectedPoints) answers.plot = practice.graph.expectedPoints;
      const expected =
        practice.fields.filter(({ reviewText }) => !reviewText).length +
        Number(Boolean(practice.graph?.expectedPoints));
      expect(grade(example.number, mode, answers).score).toBe(expected);
      const field = practice.fields.find(({ reviewText }) => !reviewText);
      if (!field) throw new Error("Missing a scored response.");
      expect(grade(example.number, mode, { ...answers, [field.id]: "99999" }).score).toBe(
        expected - 1,
      );

      const publicProps = publicLesson11Practice(practice);
      expect(JSON.stringify(publicProps)).not.toContain('"answer"');
    }
  });

  it("accepts equivalent exact radical ratios and rejects a rounded approximation", () => {
    const practice = lesson92Examples[0].independent;
    const answers = Object.fromEntries(
      practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
    );
    expect(grade(1, "independent", { ...answers, cosine: "4×√6/11" }).score).toBe(
      practice.fields.length,
    );
    const wrongRatio = grade(1, "independent", { ...answers, cosine: "4×√6/5" });
    expect(wrongRatio.score).toBe(practice.fields.length - 1);
    expect(wrongRatio.submissionData.parts.filter((part) => !part.isCorrect)).toMatchObject([
      { partId: "cosine" },
    ]);
    expect(grade(1, "independent", { ...answers, tangent: "5/(2*sqrt(24))" }).score).toBe(
      practice.fields.length,
    );
    expect(grade(1, "independent", { ...answers, tangent: "0.51031" }).score).toBe(
      practice.fields.length - 1,
    );
  });
});

it("accepts units on degree measures without treating a coterminal ray as a signed angle", () => {
  const a = {
    "terminal-angle": "-210°",
    "coterminal-angle-degrees": "510°",
    quadrant: "II",
    "reference-angle-degrees": "30°",
  };
  expect(grade(5, "independent", a).score).toBe(4);
  expect(grade(5, "independent", { ...a, "terminal-angle": "150°" }).score).toBe(3);
  expect(
    grade(6, "guided", { quadrant: "III", "reference-angle-degrees": "30°", "trig-value": "-1/2" })
      .score,
  ).toBe(3);
});

it("separates the quadrantal zero from an undefined reciprocal", () => {
  const a = {
    radius: 7,
    sine: "-1",
    cosine: "0",
    tangent: "undefined",
    cosecant: "-1",
    secant: "undefined",
    cotangent: "0",
    "undefined-reason": "Their denominators are zero.",
    plot: [{ x: 0, y: -7 }],
  };
  expect(grade(4, "guided", a).score).toBe(9);
  expect(grade(4, "guided", { ...a, cotangent: "undefined" }).score).toBe(8);
  expect(notes).toContain("cot 270° = 0");
  expect(lesson92Examples[3].worked).toMatch(/coterminal/i);
});

it("matches the ride, ladder and tree geometry in the teacher notes", () => {
  expect(notes).toContain("−240°");
  expect(notes).toContain("118 feet");
  expect(notes).toContain("12/tan 71.6°");
  expect(notes).toContain("4.0 feet");
  expect(notes).toContain("15.7 feet");
  expect(notes).toContain("24.5 feet");
  expect(notes).not.toMatch(/62-foot swing arm and 71.6°|!\[\]\(media/);
  expect(notes.match(/^## Example \d/gm)).toHaveLength(7);
});

it("checks every authored exact ratio in Lesson 9.2 in both practice modes", () => {
  for (const { number, guided, independent } of lesson92Examples) {
    for (const mode of ["guided", "independent"] as const) {
      const task = mode === "guided" ? guided : independent;
      for (const field of task.fields) {
        if (!("answerFormat" in field) || field.answerFormat !== "trigExact") continue;
        for (const answer of [field.answer].flat()) {
          const result = grade(number, mode, { [field.id]: answer });
          expect(
            result.submissionData.parts.find((p) => p.partId === field.id)?.isCorrect,
            String(answer),
          ).toBe(true);
        }
      }
    }
  }
});
