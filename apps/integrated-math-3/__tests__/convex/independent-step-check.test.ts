// @vitest-environment node
import { expect, it } from "vitest";
import { lessonReview } from "@/convex/lib/lesson_review";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import credit from "@/curriculum/skill-graph/im3-independent-practice-credit.json";
import written from "@/curriculum/independent-written-review.json";

it("selects a short check for each scored field on every assigned or held paper review", () => {
  let fields = 0;
  let tasks = 0;
  const missing: string[] = [];
  const held = Object.entries(AUTHORED_LESSON_EXAMPLES)
    .flatMap(([lesson, examples]) => examples.map((e) => lesson + "-" + e.number))
    .filter((key) => !Object.hasOwn(credit.assigned, key) && !Object.hasOwn(credit.withdrawn, key));
  expect(held).toHaveLength(84);
  expect(held.filter((key) => !Object.hasOwn(written, key))).toEqual([]);
  for (const key of Object.keys(written)) {
    expect(Object.hasOwn(credit.withdrawn, key), key).toBe(false);
    tasks++;
    const [lesson, example] = key.split("-");
    const practice = AUTHORED_LESSON_EXAMPLES[lesson].find(
      (e) => e.number === Number(example),
    )!.independent;
    const stable = "math.im3.lesson." + lesson + ".example-" + example + ".independent";
    const rubric = gradeLesson11Practice(practice, {}, true);
    const answers = Object.fromEntries(
      rubric.map(({ partId }) => [
        partId,
        partId === "plot"
          ? (practice.graph?.expectedPoints ?? Array.from({ length: 5 }, (_, x) => ({ x, y: 1 })))
          : partId === "offsets"
            ? ["1", "2"]
            : partId === "inputs" || partId === "table"
              ? ["1", "2", "3", "4", "5"]
              : "response",
      ]),
    );
    // Exercise each possible error position independently of the order in storage.
    const distinct = new Map<string, string>();
    for (const missed of rubric) {
      const parts = rubric
        .map(({ partId }) => ({
          partId,
          rawAnswer: answers[partId],
          isCorrect: partId !== missed.partId,
          score: Number(partId !== missed.partId),
          maxScore: 1,
        }))
        .reverse();
      const data = {
        contractVersion: "practice.v1",
        status: "graded",
        mode: "independent_practice",
        answers,
        parts,
      } as Parameters<typeof lessonReview>[1];
      const receipt = lessonReview(stable, data, parts.length - 1, parts.length)?.writtenReview;
      const check = receipt?.check;
      const name = key + " / " + missed.partId;
      fields++;
      if (!check) {
        missing.push(name);
        continue;
      }
      expect(receipt.otherChecks, name).toBeUndefined();
      if (!distinct.has(check.prompt)) distinct.set(check.prompt, missed.partId);
      expect(receipt.partId, name).toBe(missed.partId);
      expect(receipt.problem, name).toBe(written[key as keyof typeof written][2]);
      expect(check.source, name).toMatch(/^(?:IM[123] Lesson \d+\.\d+|Entry skill|Current step)$/);
      if (check.source.startsWith("IM3 Lesson ")) {
        const [m, l] = check.source.slice(11).split(".").map(Number);
        const [module, number] = lesson.split(".").map(Number);
        expect(m < module || (m === module && l < number), name).toBe(true);
      }
      expect(new Set(check.choices).size, name).toBe(3);
      expect(check.choices, name).toContain(check.answer);
      for (const text of [check.prompt, ...check.choices, check.hint, check.explanation])
        expect(text.trim(), name).not.toBe("");
      expect(check.prompt, name).not.toBe(receipt.problem);
    }
    const allMissed = {
      contractVersion: "practice.v1",
      status: "graded",
      mode: "independent_practice",
      answers,
      parts: rubric
        .map(({ partId }) => ({
          partId,
          rawAnswer: answers[partId],
          isCorrect: false,
          score: 0,
          maxScore: 1,
        }))
        .reverse(),
    } as Parameters<typeof lessonReview>[1];
    const review = lessonReview(stable, allMissed, 0, rubric.length)?.writtenReview;
    expect([review?.partId, ...(review?.otherChecks ?? []).map((p) => p.partId)], key).toEqual([
      ...distinct.values(),
    ]);
    expect(
      [review?.check?.prompt, ...(review?.otherChecks ?? []).map((p) => p.check.prompt)],
      key,
    ).toEqual([...distinct.keys()]);
  }
  expect({ tasks, fields }).toEqual({ tasks: 256, fields: 1804 });
  expect(missing.slice(0, 10), missing.length + " uncovered fields").toEqual([]);
});

function reviewErrors(key: string, errors: string[]) {
  const [lesson, example] = key.split("-");
  const practice = AUTHORED_LESSON_EXAMPLES[lesson].find(
    (e) => e.number === Number(example),
  )!.independent;
  const rubric = gradeLesson11Practice(practice, {}, true);
  const parts = rubric
    .map(({ partId }) => ({
      partId,
      rawAnswer: "response",
      isCorrect: !errors.includes(partId),
      score: Number(!errors.includes(partId)),
      maxScore: 1,
    }))
    .reverse();
  const data = {
    contractVersion: "practice.v1",
    status: "graded",
    mode: "independent_practice",
    answers: Object.fromEntries(parts.map((p) => [p.partId, p.rawAnswer])),
    parts,
  } as Parameters<typeof lessonReview>[1];
  return lessonReview(
    "math.im3.lesson." + lesson + ".example-" + example + ".independent",
    data,
    parts.length - errors.length,
    parts.length,
  );
}

it("suggests distinct operations in dependency order and skips correct steps", () => {
  expect(
    reviewErrors("1.5-8", ["negative-branch", "positive-branch", "square-term", "radicand"]),
  ).toEqual({ review: "constant", otherReviews: ["imaginary", "branches"] });
  expect(reviewErrors("1.5-8", ["negative-branch", "positive-branch"])).toEqual({
    review: "branches",
  });
  expect(reviewErrors("1.5-8", ["radicand"])).toEqual({ review: "imaginary" });
  expect(reviewErrors("1.5-8", [])).toBeUndefined();
});

it("uses the first missed field for each written question", () => {
  const review = reviewErrors("8.4-2", [
    "independent-fresh-expected-value",
    "independent-fresh-p20",
    "independent-fresh-p1",
  ])?.writtenReview;
  expect(review?.partId).toBe("independent-fresh-p1");
  expect(review?.otherChecks).toEqual([
    {
      partId: "independent-fresh-expected-value",
      step: expect.any(String),
      check: expect.objectContaining({ prompt: expect.any(String) }),
    },
  ]);
});

it("keeps compound modeling tasks separate from mastery and excludes withdrawn tasks", () => {
  expect(reviewErrors("1.6-1", ["feasible-count"])?.writtenReview?.check?.prompt).toBeTruthy();
  expect(reviewErrors("1.6-1", [])).toBeUndefined();
  for (const key of Object.keys(credit.withdrawn)) {
    const [lesson, number] = key.split("-");
    const practice = AUTHORED_LESSON_EXAMPLES[lesson].find(
      (e) => e.number === Number(number),
    )!.independent;
    expect(reviewErrors(key, [practice.fields[0].id]), key).toBeUndefined();
  }
});

it("checks each expression for the ticket model in IM1 before combining them", () => {
  for (const field of ["price-rule", "sales-rule"]) {
    const task = reviewErrors("1.1-3", [field])?.writtenReview;
    expect(task?.partId).toBe(field);
    expect(task?.check?.source).toBe("IM1 Lesson 1.2");
  }
});
