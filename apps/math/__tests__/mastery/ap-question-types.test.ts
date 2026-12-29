// @vitest-environment node
import { expect, it } from "vitest";
import { VERSION } from "@/convex/mastery";
import { objectivesOf } from "@/lib/mastery/graph";
import { checkResults, lessonResults } from "@/lib/mastery/lesson-evidence";
import { formsOf, isInLessons } from "@/lib/mastery/questions";
import { objectiveState, type Result } from "@/lib/mastery/state";
import { transferSkills, transferTask } from "@/lib/precalc/practice/transfer-questions";

const single = objectivesOf("precalc").filter(({ skills }) => skills.length === 1);
const start = Date.UTC(2027, 0, 4, 6);
const now = start + 86400000;
const answers = (id: string, version: number) =>
  Array.from({ length: formsOf(id) }, (_, form) => ({
    skillId: id,
    question: `daily.${form}`,
    version,
    correct: true,
    at: form < 6 ? start : now,
  })).filter((_, form) => !isInLessons(id, form));

it.each(single)(
  "can prove both question types with fresh answers for $name",
  ({ name, skills }) => {
    const [id] = skills.map(({ id }) => id);
    const results = answers(id, VERSION);
    const report = (rows: Result[]) =>
      objectiveState([id], new Set([id]), rows, 0, now, name.split(" ")[0]);
    // A student has enough new questions without using any from a lesson or skill check.
    expect(report(results).state).toBe("mastered");
    const oneType = results.map((item, i) => ({ ...item, question: `one-check.${i}` }));
    expect(report(oneType).state).toBe("not enough evidence");
  },
);

it.each(["1.3.A", "2.6.A", "3.8.C", "3.13.A", "4.12.A"])(
  "keeps the earlier %s answers with the original task",
  (code) => {
    const id = single.find(({ name }) => name.startsWith(code + " "))!.skills[0].id;
    const original = answers(id, 4).slice(0, 12);
    expect(objectiveState([id], new Set([id]), original, 0, now, code)).toMatchObject({
      results: 12,
      state: "not enough evidence",
    });
  },
);

it("does not let easier slope comparisons erase a missed speed comparison", () => {
  const id = single.find(({ name }) => name.startsWith("1.2.A "))!.skills[0].id;
  const attempts = answers(id, VERSION).slice(0, 18);
  const lastRate = attempts.findLastIndex((row) => Number(row.question.split(".")[1]) % 3 !== 0);
  attempts[lastRate].correct = false;
  const report = () => objectiveState([id], new Set([id]), attempts, 0, now, "1.2.A");
  attempts.push({ ...attempts[0], question: "daily.54", at: now });
  expect(report().state).toBe("not yet proficient");
  attempts.push({ ...attempts[0], question: "daily.55", at: now });
  expect(report().state).toBe("mastered");
});

it("requires two full binomial expansions for AP 1.11.C after work on selected terms", () => {
  const id = single.find(({ name }) => name.startsWith("1.11.C "))!.skills[0].id;
  const daily = answers(id, VERSION);
  const terms = daily.filter(({ question }) => Number(question.slice(6)) % 3 !== 0);
  const attempts: Result[] = terms.slice(0, 11);
  const report = () => objectiveState([id], new Set([id]), attempts, 0, now, "1.11.C");
  const { nodeId } = transferSkills.find(({ row }) => row === 884)!;
  const { parts } = transferTask(884, 1);
  attempts.push(
    ...checkResults(`${nodeId}.transfer.v1`, {
      attemptOrdinal: 1,
      submittedAt: start,
      score: parts.length,
      maxScore: parts.length,
      submissionData: { parts: parts.map(({ id }) => ({ partId: id, isCorrect: true })) },
    }),
  );
  expect(report()).toMatchObject({ results: 12, state: "not enough evidence", otherTypeNeeded: 2 });
  attempts.push(
    ...lessonResults("math.im3.lesson.2.5.example-1.independent", {
      attemptOrdinal: 1,
      submittedAt: now,
      score: 1,
      maxScore: 1,
      submissionData: { parts: [{ partId: "expansion", isCorrect: true }] },
    }),
  );
  expect(report()).toMatchObject({ results: 13, otherTypeNeeded: 1 });
  attempts.push(daily.find(({ question }) => question === "daily.6")!);
  expect(report()).toMatchObject({ results: 14, state: "mastered" });
});
