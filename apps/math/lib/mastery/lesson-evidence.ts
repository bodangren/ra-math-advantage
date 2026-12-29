import checkpointSkills from "../../curriculum/checkpoint-skills.json";
import checkPartSkills from "../../curriculum/precalc/check-part-skills.json";
import exerciseSkills from "../../curriculum/im3/exercise-skills.json";
import practiceSetSkills from "../../curriculum/im3/practice-set-skills.json";
import credit from "../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { independentLesson } from "../courses/independent";
import { stepProgressLimit } from "../precalc/practice/transfer-question";
import { transferSkills } from "../precalc/practice/transfer-questions";
import { currentSkillId, getSkill } from "./graph";
import type { Result } from "./state";

type Part = { partId: string; isCorrect?: boolean; hintsUsed?: number; revealStepsSeen?: number };
type Submission = {
  attemptOrdinal?: number;
  score?: number;
  maxScore?: number;
  submittedAt: number;
  submissionData: { parts: Part[] };
};

/**
 * The skill that the graded parts of an IM3 exercise prove. The second file corrects and completes
 * the credit file. An exercise that proves no single skill has no entry.
 */
const exercises: Record<string, string | null> = { ...credit.assigned, ...exerciseSkills };
export const im3ExerciseSkill = (key: string) => getSkill(exercises[key] ?? "");

// Count the possible answers only when every field is a choice. The tests check these
// counts against the questions so that reports do not need to load or generate them.
const exerciseChoices: Record<string, number> = {
  "5.5-3": 3 * 3,
  "8.1-1": 3 * 3 * 5 * 3,
  "8.1-2": 3 * 3 * 5 * 4 * 3,
  "8.1-4": 3 ** 5,
  "8.1-8": 3 * 3 * 5 * 4 * 3,
  "8.1-9": 3 * 3 * 5 * 4 * 3,
  "8.1-12": 3 ** 5,
  "8.1-13": 3 ** 5,
  "8.4-1": 3 * 2 * 3,
};
const guess = (choices?: number) => (choices ? { guessChance: 1 / choices } : {});

const checkpoints: Record<string, Record<string, string | null>> = checkpointSkills;
const format =
  /^math\.(im[123])\.lesson\.(\d+)\.(\d+)\.(?:(checkpoint)|(?:example-(\d+)\.)?independent)$/;

/**
 * The skill in the graph for a skill name of the IM1 and IM2 lesson files. Names such as
 * "source-objective-1" occur in many lessons. The graph lists these by their full name.
 */
export const lessonSkillId = (name: string) => {
  const listed = currentSkillId(name);
  if (listed !== name) return listed;
  return currentSkillId(name.replace(/^math\.im\d\.skill\.\d+\.\d+\./, "math.us-hs.skill."));
};

// Each pair asks for the same line, inequality or distance. Keep both grades.
// A shared question ID lets freshResults keep the first answer in either lesson order.
const repeatedQuestions: Record<string, string> = {
  "math.im2.lesson.9.3.independent.q1": "math.im1.lesson.5.1.independent.q1",
  "math.im2.lesson.9.2.independent.q1": "math.im1.lesson.6.4.independent.q1",
  "math.im1.lesson.14.3.independent.q4": "math.im1.lesson.10.4.checkpoint.all",
};

/**
 * What the first answer to the independent work of one lesson proves. A later attempt is a
 * correction. A hint or revealed step excludes that question from the evidence.
 */
export function lessonResults(stableActivityId: string | undefined, row: Submission): Result[] {
  const match = format.exec(stableActivityId ?? "");
  if (!match || row.attemptOrdinal !== 1 || row.score === undefined || !row.maxScore) return [];
  const [, course, unit, lesson, checkpoint, example] = match;
  const slug = `module-${unit}-lesson-${lesson}`;
  const exercise = `${unit}.${lesson}-${example}`;
  const { parts } = row.submissionData;
  const answers: {
    skill?: string | null;
    id: string;
    correct: boolean;
    parts: Part[];
    choices?: number;
  }[] =
    example || checkpoint
      ? [
          {
            skill: checkpoint ? checkpoints[course]?.[slug] : im3ExerciseSkill(exercise)?.id,
            choices: example ? exerciseChoices[exercise] : undefined,
            id: "all",
            correct: row.score === row.maxScore,
            parts,
          },
        ]
      : course === "im3"
        ? []
        : (independentLesson(course as "im1" | "im2", slug)?.questions ?? []).flatMap(
            (question) => {
              const part = parts.find(({ partId }) => partId === question.id);
              return part
                ? [
                    {
                      skill: lessonSkillId(question.skill),
                      id: question.id,
                      choices: question.options?.length,
                      correct: part.isCorrect === true,
                      parts: [part],
                    },
                  ]
                : [];
            },
          );
  return answers.flatMap(({ skill, id, correct, parts: own, choices }) =>
    skill && getSkill(skill) && !own.some((part) => part.hintsUsed || part.revealStepsSeen)
      ? [
          {
            skillId: currentSkillId(skill),
            question: repeatedQuestions[`${stableActivityId}.${id}`] ?? `${stableActivityId}.${id}`,
            ...guess(choices),
            correct,
            at: row.submittedAt,
          },
        ]
      : [],
  );
}

/**
 * The skill that a question of the older IM3 skill practice proves. A set without an entry proves the
 * skill of its own name. A set with null, or one form of a set with null, proves no skill.
 */
const practiceSets: Record<string, string | null> = practiceSetSkills;
const setChoices: Record<string, number> = {
  "math.us-hs.skill.classify-sampling-methods-and-identify-bias-in-samples-and-s": 3 * 3 * 2,
  "math.us-hs.skill.plan-a-sample-survey-with-unbiased-questions": 3 ** 4,
  "math.us-hs.skill.classify-a-random-variable": 3 * 2 * 2,
};

/** What one answer of the older IM3 skill practice proves. */
export function practiceSetResult(row: {
  id: string;
  form: number;
  correct: boolean[];
  submittedAt: number;
}): Result[] {
  const entry = practiceSets[`${row.id} ${row.form}`];
  const skill = entry === undefined ? practiceSets[row.id] : entry;
  const skillId = currentSkillId(skill === undefined ? row.id : (skill ?? ""));
  return getSkill(skillId)
    ? [
        {
          skillId,
          // Two sets can prove one skill, so the question keeps the name of its set.
          question: skill ? `im3-skill.${row.id}.${row.form}` : `im3-skill.${row.form}`,
          ...guess(setChoices[row.id]),
          correct: row.correct.every(Boolean),
          at: row.submittedAt,
        },
      ]
    : [];
}

const checks = new Map(transferSkills.map((check) => [`${check.nodeId}.transfer.v1`, check]));
const checkChoices: Record<number, number> = {
  853: 3 ** 4,
  856: 7 ** 3,
  878: 7 ** 3,
  913: 3 * 4 * 6 ** 3,
  942: 4 ** 3 * 2,
};
/**
 * The parts of an AP check that prove another skill than the check. These parts must prove that skill
 * also if all the other answers are wrong. A part with null proves none: one entry of a matrix does
 * not prove the matrix, and a prediction depends on the fitted model.
 */
const partSkills: Record<string, Record<string, string | null>> = checkPartSkills;
/** The check has 12 questions. Attempt 13 shows the first one again. */
const CHECK_QUESTIONS = 12;
/** Check 776 has two types of question, so it has 24. */
export const CHECK_ATTEMPTS = stepProgressLimit(776);
const SKILL = "math.us-hs.skill.";
/** These checks change the type of question with the attempt. Some attempts prove another skill or none. */
const typeSkills: Record<number, (seed: number) => string | null | false> = {
  // The function has its usual period, so the student does not use the step of the skill.
  916: (seed) => seed < 4 && null,
  918: (seed) => seed % 3 === 0 && null,
  // No quadratic fits, so the student does not find its concavity.
  865: (seed) => seed % 3 === 2 && null,
  // Only these two questions have a common factor at each excluded input.
  881: (seed) => seed !== 2 && seed !== 9 && null,
  // The angle is already in the principal range.
  920: (seed) => [1, 8, 11].includes(seed) && null,
  // The two rays are symmetric, so the student does not need the sum formula.
  923: (seed) => seed % 3 === 1 && null,
  921: (seed) => seed % 3 === 2 && `${SKILL}find-an-inverse-rule-on-a-restricted-tangent-domain`,
  925: (seed) => seed % 4 < 2 && `${SKILL}graph-limacons-cardioids-and-polar-circles`,
  933: (seed) => seed % 3 !== 0 && `${SKILL}parametrize-a-hyperbola-with-secant-and-tangent`,
};

/** What one attempt of an AP skill check proves: one result for each skill of its parts. */
export function checkResults(stableActivityId: string | undefined, row: Submission): Result[] {
  const check = checks.get(stableActivityId ?? "");
  if (!check || !row.attemptOrdinal || row.score === undefined || !row.maxScore) return [];
  // In the old tangent check the question gave both coordinates.
  if (check.row === 919) {
    const { parts } = row.submissionData;
    if (
      row.maxScore !== 8 ||
      parts.length !== 8 ||
      parts[0].partId !== "x" ||
      parts[1].partId !== "y"
    )
      return [];
  }
  // The earlier six-part polar check located one point without constructing the curve.
  if (check.row === 925) {
    const { parts } = row.submissionData;
    if (
      row.maxScore !== 9 ||
      parts.length !== 9 ||
      ["radius", "r1", "r2", "r3"].some((id, i) => parts[i + 1].partId !== id)
    )
      return [];
  }
  // The earlier transformation check asked for only the second basis image.
  if (check.row === 939) {
    const { parts } = row.submissionData;
    if (
      row.maxScore !== 8 ||
      parts.length !== 8 ||
      ["firstX", "firstY", "secondX", "secondY", "x", "y", "origin", "linear"].some(
        (id, i) => parts[i].partId !== id,
      )
    )
      return [];
  }
  const seed = (row.attemptOrdinal - 1) % CHECK_QUESTIONS;
  // Original check 938 alternated two determinant calculations. All twelve inverses differed.
  const earlierMatrix = check.row === 938 && row.submissionData.parts[2]?.partId === "first";
  const type = typeSkills[check.row]?.(seed);
  const own = type === null ? null : type || check.nodeId;
  const groups = Map.groupBy(row.submissionData.parts, ({ partId }) => {
    const skill = partSkills[check.row]?.[partId];
    return skill === undefined ? own : skill;
  });
  return [...groups].flatMap(([skill, parts]) =>
    skill
      ? [
          {
            skillId: currentSkillId(skill),
            // Group parts from one submission after removing repeated questions per skill.
            // A later edition of the check can reuse a seed for a different task.
            ...(groups.size > 1 && { check: `${stableActivityId}.${row.attemptOrdinal}` }),
            // One check has two types of question. The names of the parts show the type.
            question: [
              stableActivityId,
              earlierMatrix && parts[0].partId === "det" ? `original${seed % 2}` : seed,
              ...parts.map((part) => part.partId),
            ].join("."),
            ...guess(checkChoices[check.row]),
            correct: row.score === row.maxScore || parts.every((part) => part.isCorrect === true),
            at: row.submittedAt,
          },
        ]
      : [],
  );
}
