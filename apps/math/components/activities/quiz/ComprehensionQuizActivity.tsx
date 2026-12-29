"use client";

import { ComprehensionQuiz } from "@math-platform/activity-components/quiz";
import { MathText } from "@math-platform/activity-components/algebraic";
import { useFormReady } from "@math-platform/lesson-renderer/components";
import { MathInline } from "@math-platform/lesson-renderer/textbook";
import { shuffleQuizOptions } from "@/lib/activities/quiz-order";
import { parseMathSegments } from "@/lib/textbook/parse-math-segments";

function renderQuizText(text: string) {
  // The original option is also the saved answer. Format only the text on screen.
  const display = text.replace(
    /\*?(sqrt(?:\[3\])?|cuberoot)\(([\da-z +^-]+)\)(\^2)?/g,
    (match, name, value, squared) => {
      const root = name === "sqrt" ? "\\sqrt" : "\\sqrt[3]";
      const expression = root + "{" + value + "}";
      const product = match.startsWith("*") ? "\\cdot " : "";
      return "$" + product + (squared ? "(" + expression + ")^2" : expression) + "$";
    },
  );
  return parseMathSegments(display).map((segment, index) =>
    segment.type === "markdown" ? (
      <MathText key={index} text={segment.content} />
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
  quizSeed?: number;
  quizSaved?: boolean;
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
  quizSeed,
  quizSaved,
}: ActivityComponentProps) {
  const ready = useFormReady();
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

  if (mode === "teaching") {
    return (
      <div data-testid="comprehension-quiz" className="space-y-6 p-4">
        <h2 className="text-xl font-bold">Worked example</h2>
        {resolvedQuestions.map(({ id, prompt, correctAnswer, explanation }) => (
          <div key={id} className="space-y-2">
            <p className="font-medium">{renderQuizText(prompt)}</p>
            <p>
              Correct answer{" "}
              {renderQuizText(
                Array.isArray(correctAnswer) ? correctAnswer.join(", ") : correctAnswer,
              )}
            </p>
            {explanation && <p>{renderQuizText(explanation)}</p>}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div data-testid="comprehension-quiz" inert={!ready}>
      <ComprehensionQuiz
        key={activityId}
        renderText={renderQuizText}
        practiceReview={quizSaved ? "saved" : "on-submit"}
        activityId={activityId}
        mode={mode}
        questions={
          quizSeed === undefined
            ? resolvedQuestions
            : shuffleQuizOptions(resolvedQuestions, quizSeed)
        }
        onSubmit={onSubmit}
        onComplete={onComplete}
      />
    </div>
  );
}
