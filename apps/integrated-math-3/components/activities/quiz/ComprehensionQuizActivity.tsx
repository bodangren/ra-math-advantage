"use client";

import { ComprehensionQuiz } from "@math-platform/activity-components/quiz";
import { MathInline } from "@math-platform/lesson-renderer/textbook";
import { parseMathSegments } from "@/lib/textbook/parse-math-segments";

function renderQuizText(text: string) {
  return parseMathSegments(text).map((segment, index) =>
    segment.type === "markdown" ? (
      segment.content
    ) : (
      <MathInline key={index} math={segment.content} />
    ),
  );
}

export interface ActivityComponentProps {
  activityId: string;
  mode: "teaching" | "guided" | "practice";
  onSubmit?: (payload: unknown) => void;
  onComplete?: () => void;
  /** Optional questions override from authored/previewed configuration. */
  questions?: Array<{
    id: string;
    type: "multiple_choice" | "true_false" | "short_answer" | "select_all";
    prompt: string;
    options?: string[];
    correctAnswer: string | string[];
    explanation?: string;
  }>;
}

/**
 * Renders a comprehension quiz activity with sample questions across multiple formats.
 *
 * @param {ActivityComponentProps} props - Activity configuration with mode and callbacks.
 * @returns {JSX.Element} A comprehension quiz activity.
 */
export function ComprehensionQuizActivity({
  activityId,
  mode,
  onSubmit,
  onComplete,
  questions,
}: ActivityComponentProps) {
  const resolvedQuestions = questions ?? [
    {
      id: "q1",
      type: "multiple_choice" as const,
      prompt: "What is the vertex of y = x^2?",
      options: ["(0, 0)", "(1, 1)", "(2, 4)", "(0, 1)"],
      correctAnswer: "(0, 0)",
      explanation: "The vertex of y = x^2 is at (0, 0)",
    },
    {
      id: "q2",
      type: "true_false" as const,
      prompt: "The discriminant determines the number of real roots.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation:
        "When b^2 - 4ac > 0, there are two real roots; when = 0, one real root; when < 0, two imaginary roots.",
    },
    {
      id: "q3",
      type: "short_answer" as const,
      prompt: "Solve for x: x^2 = 49",
      correctAnswer: "±7",
      explanation: "Taking the square root of both sides gives x = ±7",
    },
    {
      id: "q4",
      type: "select_all" as const,
      prompt: "Select all expressions that are equivalent to x^2 - 4:",
      options: ["(x-2)(x+2)", "(x-2)^2", "x^2 - 2x - 2x + 4", "(x+2)(x-2)"],
      correctAnswer: ["(x-2)(x+2)", "(x+2)(x-2)"],
      explanation: "x^2 - 4 is a difference of squares: (x-2)(x+2) = (x+2)(x-2)",
    },
  ];

  return (
    <div data-testid="comprehension-quiz">
      <ComprehensionQuiz
        renderText={renderQuizText}
        activityId={activityId}
        mode={mode}
        questions={resolvedQuestions}
        onSubmit={onSubmit}
        onComplete={onComplete}
      />
    </div>
  );
}
