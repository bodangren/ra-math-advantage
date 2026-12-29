// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { reviewChecks } from "@/lib/activities/lesson-review";
import { im3ExerciseSkill } from "@/lib/mastery/lesson-evidence";
import { currentSkillId } from "@/lib/mastery/graph";
import { expect, it } from "vitest";
import { currentLessonPractice, lessonReview } from "@/convex/lib/lesson_review";
import { AUTHORED_LESSON_EXAMPLES, authoredPractice } from "@/lib/activities/server-grading";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import bank from "@/curriculum/im3/independent-skill-checks.json";
import written from "@/curriculum/im3/independent-written-review.json";

function singleMisses(key: string) {
  const [lesson, example] = key.split("-");
  const practice = authoredPractice(lesson, Number(example), "independent")!;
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
  const cases = rubric.map((missed) => {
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
    return { missed, parts, data };
  });
  return { lesson, stable, rubric, answers, cases };
}

it.each(["7.1-3", "7.1-6", "7.1-7"])("checks the nonzero divisor separately in %s", (key) => {
  const restriction = (part: number) =>
    reviewErrors(key, ["independent-" + part + "-restrictions"], "teacher")?.writtenReview?.check;
  expect(restriction(12)?.answer).toBe("b and c");
  const division = restriction(14);
  expect(division?.prompt).toContain("(a/b) ÷ (c/d)");
  expect(division?.answer).toBe("b, c and d");
  expect(division?.choices).toContain("b and d");
  expect(division?.explanation).toContain("c/d cannot be zero");
});

it.each(["7.6-6", "7.6-8"])(
  "checks the numerator before its zeros on a paired miss in %s",
  (key) => {
    for (const audience of ["student", "teacher"] as const) {
      const record = reviewErrors(
        key,
        ["independent-24-zeros", "independent-24-numerator"],
        audience,
      )?.writtenReview;
      expect(record?.partId).toBe("independent-24-numerator");
      expect(record?.otherChecks?.[0]?.partId).toBe("independent-24-zeros");
    }
  },
);

it("matches the offline IM3 teacher questions to each assigned single error", () => {
  type Question = [source: string, prompt: string, fieldsOrChoices: string[], key: string];
  const expected: Record<
    string,
    [number, Record<string, Question>, { skill: string; scopes: Record<string, string> }?]
  > = {};
  let changed = 0;
  for (const key of Object.keys(credit.assigned)) {
    const { stable, rubric, cases } = singleMisses(key);
    const prompts: Record<string, Question> = {};
    for (const { missed, data } of cases) {
      const receipt = lessonReview(stable, data, rubric.length - 1, rubric.length, "teacher");
      if (receipt?.review) {
        const check = reviewChecks[receipt.review];
        prompts[receipt.review] = [
          "earlierLesson" in check ? check.earlierLesson : "Current step",
          check.prompt,
          check.fields.map(([label, , options]) =>
            options ? label + " · " + options.join(" / ") : label,
          ),
          check.fields
            .map(
              ([label, answer, , exact]) =>
                `${label} → ${exact ?? String(answer).replace(/^-/, "−")}`,
            )
            .join(". "),
        ];
      } else {
        const task = receipt?.writtenReview;
        if (!task?.check || task.partId !== missed.partId)
          throw new Error(key + " / " + missed.partId);
        const { source, prompt, choices, answer, explanation } = task.check;
        prompts[task.partId] = [
          source,
          prompt,
          choices,
          answer + (/[.!?]$/.test(answer) ? " " : ". ") + explanation,
        ];
      }
    }
    expected[key] = [rubric.length, prompts];
    const skill = im3ExerciseSkill(key);
    if (
      skill &&
      skill.id !== currentSkillId(credit.assigned[key as keyof typeof credit.assigned])
    ) {
      const links = credit.standards[skill.id as keyof typeof credit.standards];
      expect(links.length).toBeGreaterThan(0);
      expect(skill.title).not.toMatch(/[\t\r\n]/);
      expected[key][2] = {
        skill: skill.title,
        scopes: Object.fromEntries(links.map(({ code, scope }) => [code, scope])),
      };
      changed++;
    }
  }
  expect(changed).toBe(124);
  expect(Object.keys(expected)).toHaveLength(388);
  const report = readFileSync(
    resolve(__dirname, "../../../../outputs/hs-curriculum-review.html"),
    "utf8",
  );
  const block = report.match(
    /<script id="im3-checks" type="application\/json">([\s\S]*?)<\/script>/,
  );
  expect(block).toBeTruthy();
  expect(JSON.parse(block![1])).toEqual(expected);
});

it("selects a short check for each scored field on every assigned or held paper review", () => {
  const selected = new Set<string>();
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
    const { lesson, stable, rubric, answers, cases } = singleMisses(key);
    const distinct = new Map<string, string>();
    for (const { missed, parts, data } of cases) {
      const receipt = lessonReview(stable, data, parts.length - 1, parts.length)?.writtenReview;
      expect(receipt).not.toHaveProperty("teacherCheck");
      const teacher = lessonReview(
        stable,
        data,
        parts.length - 1,
        parts.length,
        "teacher",
      )?.writtenReview;
      if (key === "9.6-4") {
        expect(teacher?.teacherCheck?.code, missed.partId).toBe(
          missed.partId === "i4-at-9" ? "9g" : undefined,
        );
        if (missed.partId === "i4-at-9") {
          for (const dependency of ["i4-period", "i4-model", "i4-amplitude", "i4-midline"]) {
            const both = parts.map((p) =>
              p.partId === dependency ? { ...p, isCorrect: false, score: 0 } : p,
            );
            const result = lessonReview(
              stable,
              { ...data, parts: both },
              parts.length - 2,
              parts.length,
              "teacher",
            );
            expect(result?.writtenReview?.check?.prompt, dependency).toBeTruthy();
            expect(result?.writtenReview?.teacherCheck, dependency).toBeUndefined();
          }
        }
      }
      const nameOfSkill = teacher?.teacherCheck;
      if (nameOfSkill) {
        expect(Object.hasOwn(bank, nameOfSkill.code)).toBe(true);
        expect(nameOfSkill.step).toBe(receipt?.step);
        selected.add(nameOfSkill.code);
      }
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
    const ordered = [...distinct];
    if (key === "7.6-6") {
      expect(ordered.slice(0, 3).map(([, id]) => id)).toEqual([
        "independent-24-excluded",
        "independent-24-zeros",
        "independent-24-numerator",
      ]);
      [ordered[1], ordered[2]] = [ordered[2], ordered[1]];
    }
    expect(
      [
        [review?.check?.prompt, review?.partId],
        ...(review?.otherChecks ?? []).map((p) => [p.check.prompt, p.partId]),
      ],
      key,
    ).toEqual(ordered);
  }
  expect([...selected].sort()).toEqual(Object.keys(bank).sort());
  expect({ tasks, fields }).toEqual({ tasks: 256, fields: 1804 });
  expect(missing.slice(0, 10), missing.length + " uncovered fields").toEqual([]);
});

function reviewErrors(key: string, errors: string[], audience: "student" | "teacher" = "student") {
  const [lesson, example] = key.split("-");
  const practice = authoredPractice(lesson, Number(example), "independent")!;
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
    audience,
  );
}

it.each([
  [
    "9.2-4",
    "radius",
    "(0, 11)",
    /r = 11.*sin θ = 11\/11 = 1.*cos θ = 0\/11 = 0.*csc θ = 11\/11 = 1.*cot θ = 0\/11 = 0.*tan θ.*sec θ.*undefined/,
  ],
  ["9.4-3", "independent-14-amplitude", "y = 4 sin θ", /amplitude is 4.*\(90°, 4\).*\(270°, −4\)/],
  ["9.6-1", "i1-shift", "cos(θ − 75°)", /right 75°.*1, 0, −1, 0, 1 at 75°, 165°, 255°, 345°, 435°/],
] as const)(
  "gives both roles a fresh return after a missed step in %s",
  (key, part, rule, solution) => {
    const { stable, cases, rubric } = singleMisses(key);
    const { data } = cases.find(({ missed }) => missed.partId === part)!;
    for (const audience of ["student", "teacher"] as const) {
      const task = lessonReview(
        stable,
        data,
        rubric.length - 1,
        rubric.length,
        audience,
      )?.writtenReview;
      expect(task?.partId).toBe(part);
      expect(task?.problem).toContain(rule);
      expect(task?.solution).toMatch(solution);
    }
  },
);

it.each([
  ["model", "32+x<=96", "(3 + x)(7 + x) ≤ 50"],
  ["standard-form", "x^2+32x-64<=0", "x² + 7x − 8 ≤ 0"],
])("checks binomial products after a garden %s error", (part, error, expected) => {
  const practice = authoredPractice("1.7", 5, "independent")!;
  const answers = {
    ...Object.fromEntries(
      practice.fields.map(({ id, answer }) => [
        id,
        Array.isArray(answer) ? answer[0] : String(answer),
      ]),
    ),
    plot: practice.graph!.expectedPoints,
    [part]: error,
  };
  const parts = gradeLesson11Practice(practice, answers, true);
  expect(parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([part]);
  const data: Parameters<typeof lessonReview>[1] = {
    activityId: "garden",
    attemptNumber: 1,
    submittedAt: new Date(1).toISOString(),
    contractVersion: "practice.v1",
    status: "graded",
    mode: "independent_practice",
    answers,
    parts,
  };
  for (const audience of ["student", "teacher"] as const) {
    const task = lessonReview(
      "math.im3.lesson.1.7.example-5.independent",
      data,
      parts.length - 1,
      parts.length,
      audience,
    )?.writtenReview;
    expect(task?.partId).toBe(part);
    expect(task?.check).toMatchObject({ source: "IM2 Lesson 11.3", answer: expected });
    expect(task?.problem).toContain("3 m by 5 m");
    expect(task?.solution).toContain("(x + 3)(x + 5) ≤ 48 gives x² + 8x − 33");
  }
});

it("checks the radian reference angle and the sign of cosine separately", () => {
  const angle = reviewErrors("9.2-6", ["reference-angle"])?.writtenReview;
  expect(angle?.check?.prompt).toContain("7π/6");
  expect(angle?.check?.answer).toBe("π/6");
  expect(angle?.check?.source).toBe("Current step");
  const cosine = reviewErrors("9.2-6", ["trig-value"])?.writtenReview;
  expect(cosine?.check?.source).toBe("IM2 Lesson 4.5");
  expect(cosine?.check?.prompt).toContain("Quadrant III");
  expect(cosine?.check?.answer).toBe("−3/5");
  expect(cosine?.check?.choices).toContain("3/5");
  const both = reviewErrors("9.2-6", ["trig-value", "reference-angle"], "teacher")?.writtenReview;
  expect(both?.check).toEqual(angle?.check);
  expect(both?.otherChecks?.map((other) => other.check)).toEqual([cosine?.check]);
});

it("uses earlier operations where they match the scored field and keeps new ideas local", () => {
  const sources = Object.fromEntries(
    Object.entries(reviewChecks).map(([id, check]) => [
      id,
      "earlierLesson" in check ? check.earlierLesson : undefined,
    ]),
  );
  expect(sources).toMatchObject({
    realBranches: "IM2 Lesson 12.5",
    imaginary: "IM3 Lesson 1.3",
    branches: "IM3 Lesson 1.3",
    polyMonomialRow: "IM2 Lesson 11.2",
    polyLinearFactors: "IM3 Lesson 1.4",
    polyCubeFactors: undefined,
    graphIdentifyExponentialBase: "IM3 Lesson 5.1",
    graphConvertToLog: undefined,
    graphReciprocalVertical: undefined,
    graphCosecantFromLengths: "IM2 Lesson 13.1",
    graphCosecantFromRatio: "IM2 Lesson 13.1",
    fnSwap: "IM1 Lesson 5.6",
    rationalFactorNumerator: "IM2 Lesson 11.6",
  });
  for (const [id, part, source] of [
    ["7.6-5", "independent-18-rate-equation", "IM3 Lesson 7.2"],
    ["7.6-5", "independent-18-42-rate", "Entry skill"],
    ["8.1-4", "independent-11-population", "IM1 Lesson 9.3"],
    ["8.1-7", "independent-20-conclusion-limit", "IM1 Lesson 5.4"],
    ["8.1-7", "independent-20-confound", "IM1 Lesson 5.4"],
    ["9.7-3", "independent-22-angle", "Current step"],
  ]) {
    expect.soft(reviewErrors(id, [part])?.writtenReview?.check?.source, part).toBe(source);
  }
});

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

it("checks all four revised probability steps without credit or feedback on the older edition", () => {
  const key = "8.2-1";
  const { stable, cases, rubric } = singleMisses(key);
  const props = publicLesson11Practice(AUTHORED_LESSON_EXAMPLES["8.2"][0].independent);
  expect(rubric.map((p) => p.partId)).toEqual([
    "independent-3-theoretical",
    "independent-3-experimental",
    "independent-3-compare",
    "independent-3-gap",
  ]);
  expect(
    currentLessonPractice({
      stableActivityId: stable,
      props: { ...props, fields: props.fields!.slice(0, 2) },
    }),
  ).toBeUndefined();
  expect(Object.hasOwn(credit.assigned, key)).toBe(false);
  expect(Object.hasOwn(credit.withdrawn, key)).toBe(true);
  const questions = new Set();
  for (const { data, missed } of cases) {
    const student = lessonReview(stable, data, 3, 4);
    expect(student?.writtenReview?.partId).toBe(missed.partId);
    expect(student?.writtenReview?.check?.prompt).toBeTruthy();
    questions.add(student?.writtenReview?.check?.prompt);
    expect(student?.writtenReview?.problem).toMatch(/percentage points/);
    expect(student?.writtenReview?.teacherCheck).toBeUndefined();
    expect(student?.exerciseCheck).toBeUndefined();
    expect(lessonReview(stable, data, 3, 4, "teacher")?.exerciseCheck).toBe(key);
    const old = {
      ...data,
      parts: data.parts.filter((p) => /theoretical|experimental/.test(p.partId)),
    };
    const n = old.parts.filter((p) => p.isCorrect).length;
    for (const audience of ["student", "teacher"] as const)
      expect(lessonReview(stable, old, n, 2, audience)).toBeUndefined();
  }
  expect(questions.size).toBe(4);
  expect(reviewErrors(key, ["independent-3-gap"])?.writtenReview?.check?.answer).toMatch(/points/);
  expect(reviewErrors(key, [])).toBeUndefined();
});

it("keeps compound modeling tasks separate from mastery", () => {
  expect(reviewErrors("1.6-1", ["feasible-count"])?.writtenReview?.check?.prompt).toBeTruthy();
  expect(reviewErrors("1.6-1", [])).toBeUndefined();
});

it("checks the marked step on each withdrawn exercise without granting credit", () => {
  for (const key of Object.keys(credit.withdrawn)) {
    const { stable, cases, rubric } = singleMisses(key);
    const n = rubric.length;
    expect(Object.hasOwn(credit.assigned, key)).toBe(false);
    const prompts = new Set();
    for (const { data, missed } of cases) {
      const student = lessonReview(stable, data, n - 1, n);
      const task = student?.writtenReview;
      expect(task?.partId, key).toBe(missed.partId);
      expect(task?.problem).toBeTruthy();
      expect(task?.solution).toBeTruthy();
      expect(task?.teacherCheck).toBeUndefined();
      expect(student?.exerciseCheck).toBeUndefined();
      expect(student?.review).toBeUndefined();
      const check = task!.check!;
      expect(check.prompt).toBeTruthy();
      expect(check.source).toBeTruthy();
      expect(check.explanation).toBeTruthy();
      expect(check.hint).toBeTruthy();
      expect(new Set(check.choices).size).toBe(3);
      expect(check.choices).toContain(check.answer);
      prompts.add(check.prompt);
      expect(lessonReview(stable, data, n - 1, n, "teacher")).toEqual({
        ...student,
        exerciseCheck: key,
      });
    }
    expect(prompts.size, key).toBe(n);
    expect(reviewErrors(key, [])).toBeUndefined();
  }
});

it("checks each expression for the ticket model in IM1 before combining them", () => {
  for (const field of ["price-rule", "sales-rule"]) {
    const task = reviewErrors("1.1-3", [field])?.writtenReview;
    expect(task?.partId).toBe(field);
    expect(task?.check?.source).toBe("IM1 Lesson 1.2");
  }
});

it("uses the IM1 source for sample bias and question wording without prescribing it for all errors", () => {
  for (const [key, field] of [
    ["8.1-2", "independent-5-bias"],
    ["8.1-2", "independent-5-reason"],
    ["8.1-3", "independent-10-bias"],
    ["8.1-3", "independent-10-reason"],
  ])
    expect(reviewErrors(key, [field])?.writtenReview?.check?.source).toBe("IM1 Lesson 9.3");
  expect(reviewErrors("8.1-2", ["independent-5-method"])?.writtenReview?.check?.source).toBe(
    "Current step",
  );
});

it("offers a matching teacher task for a missed operation only", () => {
  for (const [key, field, code] of [
    ["4.1-2", "independent-excluded-input", "4a"],
    ["4.5-4", "independent-combined", "4j"],
    ["4.5-4", "independent-factorization"],
    ["4.5-5", "product-2", "4j"],
    ["5.3-3", "substitution", "5e"],
    ["6.1-1", "independent-4-base", "6a"],
    ["7.5-1", "independent-2-model", "7i"],
    ["7.5-4", "independent-20-constant", "7j"],
    ["8.1-2", "independent-5-bias", "8a"],
    ["8.2-2", "independent-17-compare", "8c"],
    ["8.4-2", "independent-fresh-p0", "8f"],
    ["9.1-1", "terminal-angle-degrees", "9a"],
    ["9.1-6", "arc-length-exact", "9b"],
    ["9.3-3", "period", "9g"],
    ["4.5-5", "setup"],
    ["6.1-3", "independent-17-common-base"],
    ["8.2-2", "independent-17-random-cutoff"],
    ["9.1-6", "direction"],
    ["9.1-6", "arc-length-approx"],
    ["9.2-6", "reference-angle"],
    ["9.3-3", "first-maximum"],
  ]) {
    const review = reviewErrors(key, [field], "teacher")?.writtenReview;
    expect(review?.partId, key).toBe(field);
    expect(review?.teacherCheck?.code, key + " " + field).toBe(code);
    // A full score must suppress error advice. A hold still has a separate evidence question.
    expect(reviewErrors(key, [], "teacher")).toEqual(
      Object.hasOwn(credit.assigned, key) ? undefined : { exerciseCheck: key },
    );
  }
  const review = reviewErrors("4.5-5", ["setup", "product-2"], "teacher")?.writtenReview;
  expect(review?.partId).toBe("setup");
  expect(review?.teacherCheck).toEqual({ code: "4j", step: review?.otherChecks?.[0].step });
});

it("offers a separate teacher question for verified held and withdrawn exercises even at full score", () => {
  const expected = Object.entries(AUTHORED_LESSON_EXAMPLES).flatMap(([lesson, examples]) =>
    examples
      .map((e) => lesson + "-" + e.number)
      .filter((key) => !Object.hasOwn(credit.assigned, key)),
  );
  expect(expected).toHaveLength(88);
  for (const key of expected) {
    const { stable, cases, rubric } = singleMisses(key);
    const n = rubric.length;
    const { data, parts } = cases[0];
    const graded = {
      ...data,
      parts: parts.map((p) => ({ ...p, isCorrect: true, score: 1 })),
    } as typeof data;
    const teacher = lessonReview(stable, data, n - 1, n, "teacher");
    expect(teacher?.exerciseCheck, key).toBe(key);
    expect(teacher?.writtenReview?.check).toBeDefined();
    expect(lessonReview(stable, data, n - 1, n)).not.toHaveProperty("exerciseCheck");
    expect(lessonReview(stable, graded, n, n, "teacher")).toEqual({ exerciseCheck: key });
    expect(lessonReview(stable, graded, n, n)).toBeUndefined();
    expect(lessonReview(stable, data, n, n, "teacher")).toBeUndefined();
    expect(
      lessonReview(stable, { ...data, mode: "guided_practice" }, n - 1, n, "teacher"),
    ).toBeUndefined();
    const wrong = {
      ...data,
      answers: { ...data.answers, unrelated: parts[0].rawAnswer },
      parts: parts.map((p, i) => (i ? p : { ...p, partId: "unrelated" })),
    } as typeof data;
    expect(lessonReview(stable, wrong, n - 1, n, "teacher")).toBeUndefined();
  }
  for (const key of Object.keys(credit.assigned)) {
    const { stable, cases, rubric } = singleMisses(key);
    expect(
      lessonReview(stable, cases[0].data, rubric.length - 1, rubric.length, "teacher")
        ?.exerciseCheck,
    ).toBeUndefined();
  }
});

it("checks the shadow from the top angle before changing the angle in the return task", () => {
  const setup = reviewErrors("9.2-7", ["part-b-equation"])?.writtenReview;
  expect(setup?.check?.answer).toBe("tan θ = s/8");
  expect(setup?.check?.prompt).toMatch(/top/);
  const length = reviewErrors("9.2-7", ["part-b-shadow"])?.writtenReview;
  expect(length?.check?.answer).toBe("12.5 m");
  expect(length?.problem).toMatch(/ground/);
});

it("checks interval direction and reminds students to use full precision before rounding", () => {
  for (const [task, part, answer] of [
    ["8.5-7", "independent-8-upper", "0.66"],
    ["8.5-8", "independent-8-lower", "0.58"],
  ]) {
    const review = reviewErrors(task, [part])?.writtenReview;
    expect(review?.partId).toBe(part);
    expect(review?.check?.answer).toBe(answer);
    expect(review?.check?.explanation).toContain("Round only the final endpoint.");
  }
});
