import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { TeacherCourse, type TeacherData } from "@/components/course/TeacherCourse";
import { lessonChecks } from "@/lib/lesson-checks";
import {
  PRECALCULUS_TOPIC_12_NODE_ID as table,
  PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_NODE_ID as graph,
  PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_NODE_ID as zeros,
  PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID as degree,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID as ends,
} from "@/lib/learning-evidence/precalc-pilot";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

type Student = TeacherData["students"][number];
type Submission = Student["submissions"][number];
function attempt(
  node: string,
  submittedAt: number,
  score: number | undefined,
  maxScore: number,
  mode = "guided_practice",
): Submission {
  return {
    _id: `${node}-${mode}-${submittedAt}`,
    submittedAt,
    score,
    maxScore,
    stableActivityId: `${node}.${mode}`,
    feedback: `Feedback ${submittedAt}`,
  };
}

function show(...results: Submission[][]) {
  render(
    <TeacherCourse
      gradebook
      topic11Candidates={[]}
      data={{
        standards: [],
        classes: [],
        lessons: [],
        assignments: [],
        enrollments: [],
        students: results.map((submissions, i) => ({
          id: String(i),
          name: `Learner ${i}`,
          username: `account${i}`,
          competencies: [],
          submissions,
        })),
      }}
    />,
  );
  for (const row of screen.getAllByText(/^Learner .*\(account/)) fireEvent.click(row);
}

it.each([
  [table, 1, "1.2", "Average rate of change"],
  [graph, 1, "1.2", "Average rate of change"],
  [zeros, 2, "1.5", "Real zeros and graph behavior"],
  [degree, 1, "1.5", "Least polynomial degree"],
  [ends, 12, "1.6", "Limits at the ends of a graph"],
] as const)("gives a conditional check and a return question for %s", (node, max, topic, title) => {
  const check = lessonChecks[topic].find((item) => item.title === title)!;
  show([attempt(node, 10, max - 1, max)]);
  expect(screen.getByText(/Check independent work before recording mastery/)).toBeVisible();
  expect(screen.getByRole("link", { name: /Review written responses/ })).toHaveAttribute(
    "href",
    "/teacher/gradebook/0",
  );
  const row = screen.getByRole("listitem");
  expect(row).toHaveTextContent(`${max - 1}/${max} Feedback 10`);
  const summary = within(row).getByText(/Check one possible earlier step/);
  expect(summary).toHaveTextContent(title);
  expect(summary.closest("details")).not.toHaveAttribute("open");
  fireEvent.click(summary);
  const review = summary.closest("details")!;
  expect(review).toHaveTextContent(check.earlierLesson);
  expect(review).toHaveTextContent(/score alone cannot identify/i);
  for (const question of [check.step, check.retry, check.returnTask]) {
    expect(review).toHaveTextContent(question.prompt);
    expect(review).toHaveTextContent(question.answer);
    expect(review).toHaveTextContent(question.explanation);
  }
  expect(review).not.toHaveTextContent(/mastered|credit awarded|blocked|confirmed/i);
  expect(within(review).queryByRole("button")).toBeNull();
});

it("uses the latest result per learner and skill across both practice modes", () => {
  show(
    [
      attempt(table, 10, 0, 1),
      attempt(table, 30, 1, 1, "independent_practice"),
      attempt(graph, 20, 0, 1, "independent_practice"),
      attempt(graph, 15, 0, 1),
      attempt(graph, 40, 0, 1, "worked_example"),
    ],
    [attempt(table, 5, 0, 1, "independent_practice")],
  );
  const prompts = screen.getAllByText(/Check one possible earlier step/);
  expect(prompts).toHaveLength(2);
  expect(prompts[0].closest("li")).toHaveTextContent("Feedback 20");
  expect(prompts[1].closest("li")).toHaveTextContent("Feedback 5");
  expect(screen.getAllByRole("listitem")).toHaveLength(6);
});

it("excludes worked examples, other skills, inexact IDs and invalid or full scores", () => {
  show(
    [attempt(zeros, 1, 1, 2, "worked_example")],
    [attempt(zeros, 2, 1, 2, "guided_practice.extra")],
    [attempt("math.precalc.skill.1.5.solve-polynomial-inequalities-using-sign-charts", 3, 0, 1)],
    [attempt(ends, 4, 12, 12)],
    [attempt(ends, 5, -1, 12)],
    [attempt(ends, 6, 1.5, 12)],
    [attempt(ends, 7, 13, 12)],
    [attempt(ends, 8, 0, 1)],
    [attempt(ends, 9, undefined, 12)],
    [attempt(ends, 10, 1, 12), attempt(ends, 11, 0, 2, "independent_practice")],
    [attempt(ends, 12, 1, 12), attempt(ends, 12, 12, 12, "independent_practice")],
    [attempt(ends, Number.NaN, 1, 12)],
  );
  expect(screen.queryByText(/Check one possible earlier step/)).toBeNull();
});
