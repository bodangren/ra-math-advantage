import type { Lesson11Practice } from "../../activities/lesson-1-1-practice";
import { publicLesson11Practice } from "../../activities/lesson-1-1-practice";
import type { IntegratedKey } from "../checkpoints";
import im1m1 from "../../../curriculum/im1/independent/module-1.json";
import im1m2 from "../../../curriculum/im1/independent/module-2.json";
import im1m3 from "../../../curriculum/im1/independent/module-3.json";
import im1m4 from "../../../curriculum/im1/independent/module-4.json";
import im1m5 from "../../../curriculum/im1/independent/module-5.json";
import im1m6 from "../../../curriculum/im1/independent/module-6.json";
import im1m7 from "../../../curriculum/im1/independent/module-7.json";
import im1m8 from "../../../curriculum/im1/independent/module-8.json";
import im1m9 from "../../../curriculum/im1/independent/module-9.json";
import im1m10 from "../../../curriculum/im1/independent/module-10.json";
import im1m11 from "../../../curriculum/im1/independent/module-11.json";
import im1m12 from "../../../curriculum/im1/independent/module-12.json";
import im1m13 from "../../../curriculum/im1/independent/module-13.json";
import im1m14 from "../../../curriculum/im1/independent/module-14.json";
import im2m1 from "../../../curriculum/im2/independent/module-1.json";
import im2m2 from "../../../curriculum/im2/independent/module-2.json";
import im2m3 from "../../../curriculum/im2/independent/module-3.json";
import im2m4 from "../../../curriculum/im2/independent/module-4.json";
import im2m5 from "../../../curriculum/im2/independent/module-5.json";
import im2m6 from "../../../curriculum/im2/independent/module-6.json";
import im2m7 from "../../../curriculum/im2/independent/module-7.json";
import im2m8 from "../../../curriculum/im2/independent/module-8.json";
import im2m9 from "../../../curriculum/im2/independent/module-9.json";
import im2m10 from "../../../curriculum/im2/independent/module-10.json";
import im2m11 from "../../../curriculum/im2/independent/module-11.json";
import im2m12 from "../../../curriculum/im2/independent/module-12.json";
import im2m13 from "../../../curriculum/im2/independent/module-13.json";

type Field = Lesson11Practice["fields"][number];
type Graph = NonNullable<Lesson11Practice["graph"]>;
export type IndependentQuestion = {
  id: string;
  skill: string;
  question: string;
  options?: string[];
  answer: Field["answer"];
  answerFormat?: Extract<
    Field["answerFormat"],
    | "percent"
    | "degrees"
    | "numberSet"
    | "factoredProduct"
    | "exactValue"
    | "trigExact"
    | "piMultiple"
  >;
  alsoCorrect?: string[];
  wrong?: string[];
  hint: string;
  explanation: string;
};
export type IndependentLesson = {
  prompt?: string;
  graph?: Pick<
    Graph,
    "domain" | "range" | "axisLabels" | "xTickStep" | "functions" | "points" | "instruction"
  >;
  questions: IndependentQuestion[];
};

// One file per module. A lesson without questions has no Independent work yet.
// The validator in __tests__/courses/independent-content.test.ts checks the format.
export const INDEPENDENT_MODULES = {
  im1: [
    im1m1,
    im1m2,
    im1m3,
    im1m4,
    im1m5,
    im1m6,
    im1m7,
    im1m8,
    im1m9,
    im1m10,
    im1m11,
    im1m12,
    im1m13,
    im1m14,
  ],
  im2: [
    im2m1,
    im2m2,
    im2m3,
    im2m4,
    im2m5,
    im2m6,
    im2m7,
    im2m8,
    im2m9,
    im2m10,
    im2m11,
    im2m12,
    im2m13,
  ],
} as unknown as Record<IntegratedKey, readonly Record<string, IndependentLesson>[]>;

const lessons = {
  im1: new Map(INDEPENDENT_MODULES.im1.flatMap((unit) => Object.entries(unit))),
  im2: new Map(INDEPENDENT_MODULES.im2.flatMap((unit) => Object.entries(unit))),
};

export function independentLesson(course: IntegratedKey, slug: string) {
  return lessons[course].get(slug);
}

export function independentActivityId(course: IntegratedKey, unit: number, order: number) {
  return `math.${course}.lesson.${unit}.${order}.independent`;
}

export function independentTarget(stableActivityId: string | undefined) {
  const match = /^math\.(im1|im2)\.lesson\.([1-9]\d*)\.([1-9]\d*)\.independent$/.exec(
    stableActivityId ?? "",
  );
  if (!match) return;
  const courseKey = match[1] as IntegratedKey;
  return { courseKey, lessonSlug: `module-${match[2]}-lesson-${match[3]}` };
}

/** The question set in the format of the shared lesson exercise and its server grader. */
export function independentPractice(lesson: IndependentLesson): Lesson11Practice {
  return {
    prompt:
      lesson.prompt ??
      "Work on your own. Do the work on paper. Then enter each answer. Do not enter units.",
    ...(lesson.graph && { graph: lesson.graph }),
    fields: lesson.questions.map(({ id, question, answer, options, answerFormat }, index) => ({
      id,
      label: `${index + 1}. ${question}`,
      answer,
      ...(options && { options }),
      ...(answerFormat && { answerFormat }),
    })),
  };
}

export function independentPracticeFor(stableActivityId: string | undefined) {
  const target = independentTarget(stableActivityId);
  const lesson = target && independentLesson(target.courseKey, target.lessonSlug);
  return lesson && independentPractice(lesson);
}

/** The student page gets these props only. They contain no key, hint or explanation. */
export function independentProps(lesson: IndependentLesson) {
  return publicLesson11Practice(independentPractice(lesson));
}
