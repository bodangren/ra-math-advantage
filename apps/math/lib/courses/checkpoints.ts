import { numericAnswer } from "@math-platform/practice-core";
import im1 from "../../curriculum/im1/lesson-practice.json";
import im2 from "../../curriculum/im2/questions.json";
import reviews from "../../curriculum/im2/checkpoint-review.json";
import { checkpointReview, practiceAnswerCorrect } from "./im1/lesson-practice";
import {
  gradeQuestion,
  matchesNumericAnswer,
  questionSchema,
  requiresFraction,
  readFraction,
} from "./im2/practice/question";

export type IntegratedKey = "im1" | "im2";
export type Stage = "checkpoint" | "step" | "retry";
type Task = {
  prompt: string;
  answer: number;
  explanation: string;
  hint?: string;
  practicePair?: string;
  tolerance?: number;
};
type Target = Task & { wrong: number; title: string; source?: string; teacher: string };
const reviewKinds = ["specific", "product", "outer", "root", "equation"] as const;
type Guide = {
  title: string;
  source: string;
  teacher: string;
  step: Task;
  retry: Task;
  specific: Target;
  product?: Target;
  outer?: Target;
  root?: Target;
  equation?: Target;
};

function source(course: IntegratedKey, slug: string): Task {
  if (course === "im1" && Object.hasOwn(im1, slug)) return im1[slug as keyof typeof im1].checkpoint;
  if (course === "im2" && Object.hasOwn(im2, slug)) {
    const question = questionSchema.parse(im2[slug as keyof typeof im2]);
    if (question.kind === "numeric") return question;
  }
  throw new Error("Unknown checkpoint.");
}

// The client receives the prompt only. The server selects and grades every step.
export function checkpoint(courseKey: IntegratedKey, lessonSlug: string) {
  return { courseKey, lessonSlug, prompt: source(courseKey, lessonSlug).prompt };
}
export function reviewFor(course: IntegratedKey, slug: string, initial: string) {
  if (course === "im1") {
    const { review } = im1[slug as keyof typeof im1];
    const selected = checkpointReview(review, initial);
    return {
      kind: selected.step === review.specific ? "specific" : "general",
      title: selected.title,
      source: selected.source,
      step: selected.step as Task,
      retry: review.retry as Task,
    };
  }
  const guide: Guide = reviews[slug as keyof typeof reviews];
  const kind = reviewKinds.find((key) => {
    const target = guide[key];
    return target && matchesNumericAnswer(initial, target.wrong);
  });
  const specific = kind && guide[kind];
  return {
    kind: kind ?? "general",
    title: specific?.title ?? guide.title,
    source: specific?.source ?? guide.source,
    step: specific ?? guide.step,
    retry: guide.retry,
  };
}

// The teacher report records the selected branch without the student's raw answer.
export function teacherCheckpointReview(course: IntegratedKey, slug: string, result: string) {
  const guide: Guide | undefined =
    course === "im1"
      ? im1[slug as keyof typeof im1]?.review
      : reviews[slug as keyof typeof reviews];
  if (!guide) return;
  const key = reviewKinds.find((kind) => kind === result);
  const branch = key && guide[key];
  if (!branch && result !== "general") return;
  return { focus: branch ?? guide, step: branch ?? guide.step, retry: guide.retry };
}

export function gradeCheckpoint(
  course: IntegratedKey,
  slug: string,
  stage: Stage,
  input: string,
  initial?: string,
) {
  const value = numericAnswer(input);
  if (input.length > 128 || value === undefined) throw new Error("Invalid numeric answer.");
  const task =
    stage === "checkpoint" ? source(course, slug) : reviewFor(course, slug, initial!)[stage];
  if (course === "im2" && requiresFraction(task.prompt) && !readFraction(input))
    throw new Error("Enter a fraction.");
  const correct =
    course === "im1"
      ? practiceAnswerCorrect(task, input, value)
      : gradeQuestion({ ...task, kind: "numeric" }, input).score === 1;
  return { correct, prompt: task.prompt, explanation: task.explanation, hint: task.hint };
}
