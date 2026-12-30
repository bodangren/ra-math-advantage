import { formatAnswer, PracticeTestText } from "@/components/student/PracticeTestText";
import { ComprehensionQuizActivity } from "@/components/activities/quiz/ComprehensionQuizActivity";
import { renderToString } from "katex";
import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import PracticeTestEngine from "@/components/student/PracticeTestEngine";
import checks from "@/curriculum/im3/practice-test-checks.json";
import { getModuleConfig, getRegisteredModules } from "@/lib/practice-tests/modules";
import { gradePracticeTest } from "@/lib/practice-tests/question-banks";
import { parseMathSegments } from "@math-platform/lesson-renderer/textbook";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("keeps prices, escaped dollars and code as text in practice tests and quizzes", () => {
  const prompt = "Pay $5 or $10 plus \\$7. Use `$B$2`. Solve $2x + 3 $.";
  const { container } = render(
    <>
      <PracticeTestText text={prompt} />
      <ComprehensionQuizActivity
        mode="teaching"
        activityId="notation"
        questions={[{ id: "price", type: "short_answer", prompt, correctAnswer: "12" }]}
      />
    </>,
  );
  expect([...container.querySelectorAll("annotation")].map((item) => item.textContent)).toEqual([
    "2x + 3",
    "2x + 3",
  ]);
  expect(container.textContent?.split("Pay $5 or $10 plus $7. Use `$B$2`. Solve ")).toHaveLength(3);
});

it.each([
  ["x - 3", "$x - 3$"],
  ["√(−9)", "$\\sqrt{−9}$"],
  ["x − 6", "$x − 6$"],
  ["t(t² − 25)", "$t(t² − 25)$"],
  ["x^(2/3)", "$x^{2/3}$"],
  ["y = log_2(x)", "$y = \\log_2(x)$"],
  ["x = ±√5 and x = ±2", "$x = ±\\sqrt{5}$ and $x = ±2$"],
  ["x-axis and y-axis", "x-axis and y-axis"],
  ["Continuous exponential growth/decay", "Continuous exponential growth/decay"],
])("formats only the math in the original choice %s", (value, expected) => {
  expect(formatAnswer(value)).toBe(expected);
});

it.each(getRegisteredModules())("uses inline math in module %i and its checks", (number) => {
  const issues: string[] = [];
  const bank = getModuleConfig(number)!;
  for (const item of bank.questions) {
    const check = checks[item.id as keyof typeof checks];
    for (const [value, answer] of [
      ...[item.prompt, item.explanation, check.prompt, check.explanation].map(
        (text) => [text, false] as const,
      ),
      ...[item.correctAnswer, ...item.distractors, check.correctAnswer, check.distractor].map(
        (text) => [text, true] as const,
      ),
    ]) {
      const segments = parseMathSegments(answer ? formatAnswer(value) : value, "text");
      for (const part of segments) {
        if (part.type === "markdown") {
          if (/[\\$^_√∛∜]/.test(part.content)) issues.push(item.id + ": " + part.content);
          continue;
        }
        const html = renderToString(part.content, { throwOnError: true, output: "html" });
        const visible = html.replace(/<[^>]+>/g, "");
        if (
          part.content.includes("√") ||
          /[\\$^_]/.test(visible) ||
          !html.includes('class="katex"')
        )
          issues.push(item.id + ": " + part.content);
      }
    }
    for (const answer of [item.correctAnswer, ...item.distractors]) {
      expect(gradePracticeTest(number, [{ questionId: item.id, answer }]).score).toBe(
        Number(answer === item.correctAnswer),
      );
    }
  }
  expect(issues).toEqual([]);
});

it("renders the first response, feedback, follow-up, retry and missed questions without changing the submitted values", async () => {
  const bank = getModuleConfig(1)!;
  const question = bank.questions.find((q) => q.id === "m1-l1-q2")!;
  const answer = "y = x^2 + 4";
  const correctAnswer = "y = (x + 4)^2";
  expect(question.correctAnswer).toBe(correctAnswer);
  expect(question.distractors).toContain(answer);
  const onComplete = vi.fn();
  const api = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        correct: false,
        correctAnswer,
        explanation: question.explanation,
        review: { skill: "Powers", prompt: "Find $2^3$.", choices: ["2^2", "2^3"] },
      }),
    )
    .mockResolvedValueOnce(Response.json({ correct: false, explanation: "$2^3 = 8$." }));
  vi.stubGlobal("fetch", api);
  render(
    <PracticeTestEngine
      moduleConfig={{
        ...bank,
        questions: [
          {
            id: question.id,
            lessonId: question.lessonId,
            prompt: question.prompt,
            choices: [correctAnswer, ...question.distractors],
          },
        ],
      }}
      onComplete={onComplete}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Start Test" }));
  const heading = screen.getByRole("heading", { level: 3 });
  expect(heading.querySelector(".katex")).toBeTruthy();
  const checkAnswer = () => fireEvent.click(screen.getByText("Check answer"));
  const options = screen
    .getAllByRole("button")
    .filter(({ textContent }) => textContent !== "Check answer");
  expect(options.every((b) => !!b.querySelector(".katex"))).toBe(true);
  const option = (formula: string) =>
    options.find((b) => b.querySelector("annotation")?.textContent === formula)!;
  fireEvent.click(option(answer));
  checkAnswer();
  const review = await screen.findByRole("region", { name: "Check one step" });
  await waitFor(() =>
    expect(screen.getByRole("status").querySelectorAll(".katex").length).toBeGreaterThanOrEqual(2),
  );
  expect(review.querySelectorAll(".katex")).toHaveLength(3);
  const step = within(review)
    .getAllByRole("button")
    .find((b) => b.querySelector("annotation")?.textContent === "2^2")!;
  fireEvent.click(step);
  await waitFor(() =>
    expect(within(review).getByRole("status").querySelector(".katex")).toBeTruthy(),
  );
  expect(JSON.parse(api.mock.calls[1][1].body)).toEqual({
    moduleNumber: 1,
    questionId: question.id,
    answer,
    reviewAnswer: "2^2",
  });
  fireEvent.click(screen.getByText("Try the original question again"));
  fireEvent.click(option(correctAnswer));
  checkAnswer();
  expect(screen.getByText("Correct on retry.")).toBeVisible();
  fireEvent.click(screen.getByText("Continue"));
  fireEvent.click(screen.getByText("Review missed questions"));
  expect(
    screen.getByText("Your answer").parentElement?.querySelector("annotation"),
  ).toHaveTextContent(answer);
  expect(
    screen.getByText("Correct answer").parentElement?.querySelector("annotation"),
  ).toHaveTextContent(correctAnswer);
  expect(document.querySelectorAll("details .katex").length).toBeGreaterThanOrEqual(4);
  expect(onComplete).toHaveBeenCalledWith(
    expect.objectContaining({ score: 0, answers: [{ questionId: question.id, answer }] }),
  );
});
