import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { GraphingExplorerActivity } from "@/components/activities/graphing/GraphingExplorerActivity";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { ComprehensionQuizActivity } from "@/components/activities/quiz/ComprehensionQuizActivity";
import { Topic18RationalSelfCheck } from "@/components/precalc/student/Topic18RationalSelfCheck";
import { LessonChecks } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "@/lib/precalc/lesson-checks";
import { writtenChecks } from "@/lib/precalc/written-checks";

it("shows the power in the IM3 Explore equation and keeps the original rule", () => {
  render(
    <GraphingExplorerActivity activityId="graph" mode="explore" equation="y = x^2 - 5x + 6" />,
  );
  const values = screen.getByRole("status", { name: "Graph values" });
  expect(values.querySelector("sup")?.textContent).toBe("2");
  expect(values.textContent).toContain("y = 2");
});

it("formats a power in an IM3 response label and preserves the field name", () => {
  const { container } = render(
    <Lesson11PracticeActivity
      activityId="coefficient"
      mode="practice"
      fields={[{ id: "cubic", label: "f(-5): x^3 coefficient" }]}
    />,
  );
  expect(container.querySelector("label sup")?.textContent).toBe("3");
  expect(screen.getByRole("textbox", { name: "f(-5): x^3 coefficient" })).toBeTruthy();
});

it.each(["2.3", "2.4", "2.5", "2.6", "2.13"])(
  "displays the AP %s written check without typed powers",
  (topic) => {
    const check = writtenChecks[topic];
    const { container } = render(<LessonChecks checks={[check]} returnId="lesson" />);
    fireEvent.click(screen.getByText(check.title));
    expect(container.querySelector(".katex-error")).toBeNull();
    container.querySelectorAll("annotation").forEach((source) => source.remove());
    expect(container.textContent).not.toContain("^");
    expect(Array.from(container.querySelectorAll("input"), (option) => option.value)).toEqual(
      check.entry.choices,
    );
  },
);

it("formats unmarked powers in IM3 Discourse alongside authored math", () => {
  const { container } = render(
    <ComprehensionQuizActivity
      activityId="discourse"
      mode="practice"
      questions={[
        {
          id: "square",
          type: "multiple_choice",
          prompt: "Complete x^2 + 10x + ___ for $x > 0$.",
          options: ["5^2", "10^2"],
          correctAnswer: "5^2",
        },
      ]}
    />,
  );
  expect(container.querySelectorAll("sup")).toHaveLength(3);
  expect(container.querySelectorAll(".katex")).toHaveLength(1);
  fireEvent.click(screen.getByRole("radio", { name: "5^2" }));
  expect(screen.getByRole("radio", { name: "5^2", checked: true })).toBeTruthy();
});

it("shows AP 2.6 powers and still checks the original option", () => {
  const check = lessonChecks["2.6"].find((item) => item.entry.answer === "4·2^x")!;
  const { container } = render(<LessonChecks checks={[check]} returnId="lesson" />);
  fireEvent.click(screen.getByText(check.title));
  expect(container.querySelectorAll("msup, sup")).toHaveLength(5);
  const answer = screen.getByRole("radio", { name: "4·2^x" });
  fireEvent.click(answer);
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(screen.getByText("Correct.")).toBeTruthy();
});

it("shows AP 1.8 fractions without changing the cancellation choice", () => {
  const { container } = render(
    <Topic18RationalSelfCheck recommendation="cancellation" writtenWorkAnchor="work" />,
  );
  expect(container.querySelectorAll("mfrac")).toHaveLength(4);
  const answer = screen.getByRole<HTMLInputElement>("radio", { name: "(x − 6)/(x + 4)" });
  fireEvent.click(answer);
  expect(answer.checked).toBe(true);
});
