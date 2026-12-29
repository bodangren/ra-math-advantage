import checkpointSkills from "../../curriculum/checkpoint-skills.json";
import credit from "../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { independentLesson } from "../courses/independent";
import { currentSkillId, getSkill } from "./graph";
import type { Result } from "./state";

type Part = { partId: string; isCorrect?: boolean; hintsUsed?: number };
type Submission = {
  attemptOrdinal?: number;
  score?: number;
  maxScore?: number;
  submittedAt: number;
  submissionData: { parts: Part[] };
};

const exercises: Record<string, string> = {
  ...credit.assigned,
  // Lesson 6.3 needs logarithms for its inequality. Lesson 5.2 uses equal bases.
  "6.3-4": "math.us-hs.skill.solve-exponential-inequalities-by-using-common-logarithms",
  // This complex fraction is one quotient. Lesson 7.2 teaches the other complex fractions.
  "7.1-5": "math.us-hs.skill.simplify-rational-expressions-by-multiplying-and-dividing",
  // The credit file has no entry for Lessons 7.5 and 9.1. These skills are what the app checks.
  "7.5-1": "math.us-hs.skill.identify-and-solve-direct-variation",
  "7.5-2": "math.us-hs.skill.identify-and-solve-joint-variation",
  "7.5-3": "math.us-hs.skill.identify-and-solve-inverse-variation",
  "7.5-4": "math.us-hs.skill.identify-and-solve-combined-variation",
  "7.5-5": "math.us-hs.skill.recognize-and-solve-inverse-and-combined-variation-equations",
  "9.1-1": "math.us-hs.skill.draw-a-directed-angle-in-standard-position",
  "9.1-2": "math.us-hs.skill.draw-angles-in-standard-position-and-identify-coterminal-ang",
  "9.1-3": "math.us-hs.skill.find-positive-and-negative-coterminal-angles",
  "9.1-4": "math.us-hs.skill.convert-between-degrees-and-radians",
  "9.1-5": "math.us-hs.skill.convert-between-degrees-and-radians",
  "9.1-6": "math.us-hs.skill.find-arc-length-from-radius-and-radian-measure",
};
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

/**
 * What the first answer to the independent work of one lesson proves. A later attempt is a
 * correction of a question that the student saw, and an answer with a hint is not independent.
 */
export function lessonResults(stableActivityId: string | undefined, row: Submission): Result[] {
  const match = format.exec(stableActivityId ?? "");
  if (!match || row.attemptOrdinal !== 1 || row.score === undefined || !row.maxScore) return [];
  const [, course, unit, lesson, checkpoint, example] = match;
  const slug = `module-${unit}-lesson-${lesson}`;
  const { parts } = row.submissionData;
  const answers: { skill?: string | null; id: string; correct: boolean; parts: Part[] }[] =
    example || checkpoint
      ? [
          {
            skill: checkpoint
              ? checkpoints[course]?.[slug]
              : exercises[`${unit}.${lesson}-${example}`],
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
                      correct: part.isCorrect === true,
                      parts: [part],
                    },
                  ]
                : [];
            },
          );
  return answers.flatMap(({ skill, id, correct, parts: own }) =>
    skill && getSkill(skill) && !own.some((part) => part.hintsUsed)
      ? [
          {
            skillId: currentSkillId(skill),
            question: `${stableActivityId}.${id}`,
            correct,
            at: row.submittedAt,
          },
        ]
      : [],
  );
}
