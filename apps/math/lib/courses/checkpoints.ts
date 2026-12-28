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
  tolerance?: number;
};
type Target = Task & { wrong: number; title: string; source?: string };
type Guide = {
  title: string;
  source: string;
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
  const kind = (["specific", "product", "outer", "root", "equation"] as const).find((key) => {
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
