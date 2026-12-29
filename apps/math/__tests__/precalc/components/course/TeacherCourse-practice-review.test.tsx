import { outcomeText } from "@/lib/practice/outcome";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { TeacherCourse, type TeacherData } from "@/components/precalc/course/TeacherCourse";
import { recoveryChecks } from "@/lib/precalc/practice/transfer-recovery";
import { lessonChecks } from "@/lib/precalc/lesson-checks";
import {
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID,
  PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_NODE_ID,
  PRECALCULUS_TOPIC_12_POINTWISE_COMPARISON_NODE_ID,
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_NODE_ID,
  PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_NODE_ID,
  PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_NODE_ID,
  PRECALCULUS_TOPIC_13_CONCAVITY_NODE_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_NODE_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_NODE_ID,
  PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_NODE_ID,
  PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_NODE_ID,
  PRECALCULUS_TOPIC_12_NODE_ID as table,
  PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_NODE_ID as graph,
  PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_NODE_ID as zeros,
  PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID as degree,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID as ends,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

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
        classes: [{ _id: "c", name: "Class" }],
        enrollments: results.map((_, i) => ({
          _id: "e" + i,
          classId: "c",
          studentId: String(i),
          status: "active",
          enrolledAt: 1,
        })),
        students: results.map((submissions, i) => ({
          id: String(i),
          name: `Learner ${i}`,
          username: `account${i}`,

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
  [ends, 12, "1.4", "Polynomial end behavior from the leading term"],
  [PRECALCULUS_PILOT_NODE_ID, 3, "1.1", "Intervals of increase, decrease and constant value"],
  [PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID, 1, "1.1", "Water height in a filling container"],
  [PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_NODE_ID, 1, "1.2", "Rank local slopes on a graph"],
  [PRECALCULUS_TOPIC_12_POINTWISE_COMPARISON_NODE_ID, 1, "1.2", "Order rates at three points"],
  [
    PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_NODE_ID,
    1,
    "1.2",
    "Negative rates on a parabola",
  ],
  [
    PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_NODE_ID,
    1,
    "1.2",
    "Quantities that change in opposite directions",
  ],
  [
    PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_NODE_ID,
    3,
    "1.3",
    "Linear and quadratic rate patterns",
  ],
  [PRECALCULUS_TOPIC_13_CONCAVITY_NODE_ID, 1, "1.3", "Concavity from changing rates"],
  [
    PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_NODE_ID,
    6,
    "1.4",
    "Polynomial degree and leading coefficient",
  ],
  [
    PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID,
    2,
    "1.4",
    "Polynomial end behavior from the leading term",
  ],
  [
    PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_NODE_ID,
    3,
    "1.4",
    "Relative and absolute extrema of a polynomial",
  ],
  [
    PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_NODE_ID,
    2,
    "1.4",
    "Read the sign before describing the trend",
  ],
  [
    PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_NODE_ID,
    3,
    "1.5",
    "Polynomial inequalities with a sign chart",
  ],
] as const)("gives a conditional check and a return question for %s", (node, max, topic, title) => {
  const check = lessonChecks[topic].find((item) => item.title === title)!;
  show([attempt(node, 10, max - 1, max)]);
  expect(screen.getByText(/Check independent work before recording mastery/)).toBeVisible();
  expect(screen.getByRole("link", { name: /Review written responses/ })).toHaveAttribute(
    "href",
    "/teacher/precalc/review/gradebook/0",
  );
  const row = screen.getByRole("listitem");
  expect(row).toHaveTextContent(outcomeText(max - 1, max));
  expect(within(row).getByText("Feedback 10")).toBeVisible();
  const summary = within(row).getByText(/Check one possible earlier step/);
  expect(summary).toHaveTextContent(title);
  expect(summary.closest("details")).not.toHaveAttribute("open");
  fireEvent.click(summary);
  const review = summary.closest("details")!;
  expect(review).toHaveTextContent(check.earlierLesson);
  expect(review).toHaveTextContent(/result alone cannot identify/i);
  for (const question of [check.step, check.retry, check.returnTask]) {
    expect(review).toHaveTextContent(question.prompt);
    expect(review).toHaveTextContent(question.answer);
    expect(review).toHaveTextContent(question.explanation);
  }
  expect(review).not.toHaveTextContent(/mastered|credit awarded|blocked|confirmed/i);
  expect(within(review).queryByRole("button")).toBeNull();
});

it("names each practice skill and mode, including prior attempts and worked examples", () => {
  const tableTitle = "Compare average rates of change across intervals";
  const graphTitle = "Compute and interpret the average rate of change";
  const intervals = "Identify intervals of increase, decrease, and constant behavior from graphs";
  show([
    { ...attempt(table, 1, 0, 1), skillTitle: tableTitle },
    { ...attempt(table, 2, 1, 1, "independent_practice"), skillTitle: tableTitle },
    { ...attempt(graph, 3, 1, 1), skillTitle: graphTitle },
    {
      ...attempt(PRECALCULUS_PILOT_NODE_ID, 4, undefined, 1, "worked_example"),
      skillTitle: intervals,
    },
  ]);
  const rows = screen.getAllByRole("listitem");
  expect(rows[0]).toHaveTextContent(tableTitle);
  expect(rows[0]).toHaveTextContent("Guided practice");
  expect(rows[0]).toHaveTextContent("Topic 1.2");
  expect(rows[0]).toHaveTextContent("Not correct yet");
  expect(rows[0]).toHaveTextContent("1 Jan 1970, 08:00:00 Beijing time");
  expect(within(rows[0]!).getByText("Feedback 1").tagName).toBe("P");
  expect(rows[1]).toHaveTextContent(tableTitle);
  expect(rows[1]).toHaveTextContent("Independent practice");
  expect(rows[2]).toHaveTextContent(graphTitle);
  expect(rows[3]).toHaveTextContent("Worked example");
  expect(rows[3]).toHaveTextContent(intervals);
  for (const row of rows) expect(row).not.toHaveTextContent(/math\.precalc/);
});

it("keeps scores and feedback without naming an unknown or inexact activity", () => {
  show([
    attempt("math.precalc.skill.unknown", 1, 1, 2),
    attempt(table, 2, 1, 2, "guided_practice.extra"),
    { ...attempt(table, 3, 1, 2), stableActivityId: undefined },
  ]);
  const rows = screen.getAllByRole("listitem");
  expect(rows).toHaveLength(3);
  rows.forEach((row, index) => {
    expect(row).toHaveTextContent("Skill unavailable");
    expect(row).toHaveTextContent("Partly correct");
    expect(within(row).getByText(`Feedback ${index + 1}`)).toBeVisible();
    expect(row).not.toHaveTextContent(/math\.precalc|Compare average rates/);
  });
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

it("keeps an Independent miss after full Guided work until a full Independent answer", () => {
  show(
    [attempt(degree, 20, 1, 1), attempt(degree, 10, 0, 1, "independent_practice")],
    [attempt(ends, 11, 11, 12, "independent_practice"), attempt(ends, 21, 12, 12)],
    [
      attempt(degree, 12, 0, 1, "independent_practice"),
      attempt(degree, 22, 1, 1),
      attempt(degree, 32, 1, 1, "independent_practice"),
      attempt(degree, 42, 1, 1),
    ],
    [attempt(table, 13, 0, 1), attempt(table, 23, 1, 1)],
  );
  const prompts = screen.getAllByText(/Check one possible earlier step/);
  expect(prompts).toHaveLength(2);
  expect(prompts[0].closest("li")).toHaveTextContent("Not correct yet");
  expect(prompts[0].closest("li")).toHaveTextContent("Feedback 10");
  expect(prompts[1].closest("li")).toHaveTextContent("Partly correct");
  expect(prompts[1].closest("li")).toHaveTextContent("Feedback 11");
});

it("does not restore a stale Independent miss through an unclear result", () => {
  const first = attempt(degree, 1, 0, 1, "independent_practice");
  const guided = attempt(degree, 4, 1, 1);
  const tie = attempt(degree, 3, 0, 1, "independent_practice");
  show(
    [first, attempt(degree, 3, 0, 2, "independent_practice"), guided],
    [first, attempt(degree, 3, undefined, 1, "independent_practice"), guided],
    [first, tie, { ...tie, _id: "conflict", score: 1 }, guided],
    [first, attempt(degree, 3, 0, 1, "independent_practice"), attempt(degree, 3, 1, 1)],
    [first, attempt(degree, 3, 2, 2)],
    [first, attempt(degree, Number.NaN, 0, 1, "independent_practice"), guided],
  );
  expect(screen.queryByText(/Check one possible earlier step/)).toBeNull();
});

it.each(["guided_practice", "independent_practice"])(
  "limits a full %s degree score to the number and requests separate evidence",
  (mode) => {
    show([attempt(degree, 4, 0, 1, mode), attempt(degree, 5, 1, 1, mode)]);
    const note = screen.getByText(/This result checks only the least degree/);
    expect(note.closest("li")).toHaveTextContent("Correct");
    expect(note.closest("li")).toHaveTextContent("Feedback 5");
    expect(note).toHaveTextContent("Topic 1.5 Independent Practice, Problem 2");
    expect(note).toHaveTextContent(/both conjugates/);
    expect(note).toHaveTextContent(/multiplicities/);
    expect(note).toHaveTextContent(/separate written response/);
    expect(note).toHaveTextContent(/complete factorization/);
    expect(note).toHaveTextContent(/four linear factors/);
    expect(screen.queryByText(/Check one possible earlier step/)).toBeNull();
  },
);

it("shows the degree limit for an incomplete score without attaching it to another task", () => {
  show(
    [attempt(degree, 1, 0, 1)],
    [attempt(zeros, 2, 2, 2)],
    [attempt(degree, 3, 1, 1, "worked_example")],
    [attempt(degree, 4, 0, 1), attempt(degree, 5, 2, 2)],
    [attempt(degree, 6, 1, 1), attempt(degree, 6, 0, 1, "independent_practice")],
  );
  const note = screen.getByText(/This result checks only the least degree/);
  expect(note.closest("li")).toHaveTextContent("Not correct yet");
  expect(note.closest("li")).toHaveTextContent("Feedback 1");
  expect(note.closest("li")).toHaveTextContent("Check one possible earlier step");
});

it("keeps the regular Independent miss on its own row after a correct Form B", () => {
  const original = attempt(degree, 1, 0, 1, "independent_practice");
  const alternate = {
    ...attempt(degree, 2, 1, 1, "independent_practice"),
    alternate: true as const,
  };
  show([original, alternate]);
  const row = screen.getByText("Form B · Practice only").closest("li");
  expect(row).toHaveTextContent("Correct");
  expect(row).toHaveTextContent("Feedback 2");
  expect(row).not.toHaveTextContent("Feedback 1");
  const missed = screen.getByText(/Check one possible earlier step/).closest("li");
  expect(missed).toHaveTextContent("Not correct yet");
  expect(missed).toHaveTextContent("Feedback 1");
  expect(missed).not.toHaveTextContent("Form B");
});

it("keeps only the latest regular miss after repeated Form B and Guided successes", () => {
  const regular = (time: number, score: number) =>
    attempt(ends, time, score, 12, "independent_practice");
  const alternate = (time: number) => ({ ...regular(time, 12), alternate: true as const });
  show(
    [alternate(4), regular(3, 11), alternate(2), regular(1, 10), alternate(5)],
    [regular(6, 9), alternate(7), attempt(ends, 8, 12, 12)],
    [regular(9, 11), alternate(10), regular(11, 12), alternate(12)],
    [alternate(13), alternate(14)],
  );
  const checks = screen.getAllByText(/Check one possible earlier step/);
  expect(checks).toHaveLength(2);
  expect(checks[0].closest("li")).toHaveTextContent("Feedback 3");
  expect(checks[1].closest("li")).toHaveTextContent("Feedback 6");
  expect(screen.getAllByText("Form B · Practice only")).toHaveLength(8);
});

it("does not recover an old miss through an ambiguous regular result after Form B", () => {
  const first = attempt(table, 1, 0, 1, "independent_practice");
  const tie = attempt(table, 2, 0, 1, "independent_practice");
  const alternate = {
    ...attempt(table, 3, 1, 1, "independent_practice"),
    alternate: true as const,
  };
  show(
    [first, tie, { ...tie, _id: "conflict", score: 1 }, alternate],
    [first, { ...tie, score: undefined }, alternate],
  );
  expect(screen.queryByText(/Check one possible earlier step/)).toBeNull();
});

const reviewTime = Date.UTC(2026, 11, 15, 10);
const classes = [
  { classId: "a", className: "Morning" },
  { classId: "b", className: "Afternoon" },
];

function review(
  status: "draft" | "unavailable" | "pending" | "confirmed",
  classChoices = classes,
): Submission {
  return {
    _id: "review-12",
    stableActivityId: `${table}.worked_example`,
    submittedAt: reviewTime,
    dashboardIntroduction: {
      topic: "1.2",
      skillTitle: "Compare rates of change",
      status,
      classChoices,
    },
  };
}

it.each([
  ["draft", "Practice only. Curriculum approval is pending."],
  ["unavailable", "Ask the student to review the approved example in the current assigned lesson."],
  ["confirmed", "Saved"],
] as const)("shows the %s student review without a confirmation control", (status, message) => {
  show([review(status)]);
  const row = screen.getByText(message).closest("li")!;
  expect(row).toHaveTextContent("Topic 1.2");
  expect(row).toHaveTextContent("Compare rates of change");
  expect(row).toHaveTextContent("Learner 0");
  expect(row.querySelector("time")).toHaveAttribute("datetime", new Date(reviewTime).toISOString());
  expect(row).not.toHaveTextContent(/Ungraded|No result|math\.precalc|increase and decrease/);
  expect(within(row).queryByRole("button")).toBeNull();
  expect(within(row).queryByRole("combobox")).toBeNull();
});

it("keeps a pending review read-only without an eligible class", () => {
  show([review("pending", [])]);
  expect(screen.getByText("No active class has this lesson assigned.")).toBeVisible();
  expect(screen.queryByRole("button", { name: "Confirm that you taught this" })).toBeNull();
});

it("submits only the chosen class and pending review, then retries the same request on a malformed reply", async () => {
  const post = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ delivery: "new", masteryApplied: true }))
    .mockResolvedValueOnce(Response.json({ delivery: "replay" }));
  vi.stubGlobal("fetch", post);
  try {
    show([review("pending")], [review("draft")]);
    expect(screen.getByRole("heading", { name: "Classroom introductions" })).toBeVisible();
    const confirm = screen.getByRole("button", { name: "Confirm that you taught this" });
    expect(confirm).toHaveAttribute("type", "submit");
    const select = screen.getByRole("combobox", { name: "Class" });
    expect(within(select).getAllByRole("option")).toHaveLength(2);
    select.focus();
    expect(select).toHaveFocus();
    fireEvent.change(select, { target: { value: "b" } });
    confirm.focus();
    expect(confirm).toHaveFocus();
    fireEvent.submit(confirm.closest("form")!);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not confirm the save. Try again.",
    );
    expect(screen.queryByText("Saved")).toBeNull();
    expect(select).toBeDisabled();
    expect(post.mock.calls[0][0]).toBe("/api/precalc/teacher/course");
    expect(JSON.parse(post.mock.calls[0][1].body)).toEqual({
      action: "recordPracticeExposure",
      studentId: "0",
      classId: "b",
      submissionId: "review-12",
    });
    fireEvent.click(confirm);
    expect(await screen.findByText("Saved")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Review introductions for/ })).toBeNull();
    expect(post.mock.calls[1][1].body).toBe(post.mock.calls[0][1].body);
    expect(screen.getByText("Practice only. Curriculum approval is pending.")).toBeVisible();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("directs teachers to practice results when the other Topic 1.1 skill is pending", () => {
  const source = review("pending");
  show([
    {
      ...source,
      stableActivityId: `${PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID}.worked_example`,
      dashboardIntroduction: {
        ...source.dashboardIntroduction!,
        topic: "1.1",
        skillTitle: "Match a graph to a physical model",
      },
    },
  ]);
  expect(screen.queryByText(/No Topic 1.1 classroom introductions/)).toBeNull();
  expect(
    screen.getByRole("button", { name: "Review introductions for Learner 0 (account0)" }),
  ).toBeVisible();
  expect(
    screen.getByRole("heading", { name: "Topic 1.1 · Match a graph to a physical model" }),
  ).toBeVisible();
});

it("keeps a review without a valid time unavailable", () => {
  show([{ ...review("pending"), submittedAt: Number.NaN }]);
  expect(screen.queryByRole("button", { name: "Confirm that you taught this" })).toBeNull();
  expect(screen.getByText(/Ask the student to review the approved example/)).toBeVisible();
});

it("routes a missed Independent score and a later successful score to their exact written checks", () => {
  show([
    attempt(table, 10, 0, 1, "independent_practice"),
    attempt(table, 20, 1, 1),
    attempt(graph, 30, 1, 1, "independent_practice"),
    attempt(zeros, 40, 1, 1),
    attempt(ends, 50, 12, 12, "worked_example"),
  ]);
  const links = screen.getAllByRole("link", { name: /Open written checks/ });
  expect(links).toHaveLength(2);
  expect(links[0]).toHaveAttribute("href", "/teacher/precalc/assessments?skill=" + table);
  expect(links[0].closest("li")).toHaveTextContent("Feedback 10");
  expect(links[1]).toHaveAttribute("href", "/teacher/precalc/assessments?skill=" + graph);
  expect(links[1].closest("li")).toHaveTextContent("Feedback 30");
});

it.each([
  [PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_NODE_ID, 1, 859],
  [PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID, 2, 868],
  [degree, 1, 776],
] as const)("offers a separate written check for the current miss on %s", (node, max, row) => {
  show(
    [
      attempt(node, 1, 0, max),
      attempt(node, 2, max - 1, max, "independent_practice"),
      attempt(node, 3, max, max),
    ],
    [attempt(node, 4, max - 1, max)],
  );
  const checks = screen.getAllByRole("link", { name: /Check the earlier skill/ });
  expect(checks).toHaveLength(2);
  for (const [i, link] of checks.entries()) {
    const item = link.closest("li")!;
    expect(item).toHaveTextContent(i === 0 ? "Feedback 2" : "Feedback 4");
    expect(link).toHaveAttribute("href", "/teacher/precalc/assessments?standard=" + row);
    expect(item).toHaveTextContent(/no automatic credit/i);
    expect(
      within(item).getByRole("link", { name: "Open written checks for this skill" }),
    ).toHaveAttribute("href", "/teacher/precalc/assessments?skill=" + node);
  }
});

it("omits prerequisite worksheets after correction and for ambiguous or unrelated results", () => {
  const miss = attempt(degree, 1, 0, 1, "independent_practice");
  show(
    [miss, attempt(degree, 2, 1, 1, "independent_practice")],
    [miss, attempt(degree, 2, 0, 2)],
    [miss, attempt(degree, 1, 1, 1)],
    [miss, attempt(degree, Number.NaN, 0, 1)],
    [attempt(degree, 3, undefined, 1)],
    [attempt(degree, 4, 0, 1, "worked_example")],
    [attempt(table, 5, 0, 1), attempt(ends, 6, 11, 12)],
  );
  expect(screen.queryByRole("link", { name: /Check the earlier skill/ })).toBeNull();
});

it("isolates the second problem family and gives teachers the exact missed step", () => {
  const submission = {
    ...attempt(table, 100, 1, 2, "transfer.v1"),
    transferReview: {
      row: 858,
      missed: ["rate2"],
      title: "Rates over unequal intervals",
      prompt: "Compare rates.",
      attempt: 2,
      parts: [
        { label: "First rate", rawAnswer: "4", isCorrect: true },
        { label: "Second rate", rawAnswer: "2", isCorrect: false },
      ],
    },
  };
  show([submission]);
  expect(screen.getByText(/Rates over unequal intervals/)).toHaveTextContent("Topic 1.2");
  expect(screen.getByText("1 Jan 1970, 08:00:00 Beijing time")).toBeVisible();
  expect(screen.getByText(/Review your steps/)).toHaveTextContent(/can share/);
  expect(screen.getByText(/Unshared answers stay private/)).toBeVisible();
  expect(screen.queryByText(/Shared steps ·/)).toBeNull();
  expect(screen.queryByText(/gradebook does not save/)).toBeNull();
  const earlier = screen.getByText(/Check one possible earlier step/).closest("details")!;
  fireEvent.click(earlier.querySelector("summary")!);
  expect(within(earlier).getAllByText("Answer")).toHaveLength(3);
  expect(screen.getByText(/Second rate.*2.*Check/)).toBeTruthy();
  expect(screen.getByText(/First rate.*4.*Correct/)).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Open written checks for this skill" }).getAttribute("href"),
  ).toBe("/teacher/precalc/assessments?standard=858");
});

it("opens the full skill check history for each learner even without a recent attempt", () => {
  show([], []);
  for (const id of [0, 1]) {
    expect(
      screen.getByRole("link", { name: "Review all skill checks for Learner " + id }),
    ).toHaveAttribute("href", "/teacher/precalc/review/gradebook/" + id + "?practice=1");
  }
});

function cart(n: number, time: number, missed: string[]): Submission {
  const ids = ["displacement", "velocity", "speed"];
  return {
    ...attempt("cart", time, 3 - missed.length, 3, "transfer.v1"),
    _id: "cart-" + n,
    transferReview: {
      row: 860,
      attempt: n,
      title: "Cart motion",
      prompt: "Compare the rates.",
      missed,
      parts: ids.map((label) => ({ label, rawAnswer: "2", isCorrect: !missed.includes(label) })),
    },
  };
}

it("keeps earlier transfer answers but suggests help only for a learner's latest attempt on that skill", () => {
  show(
    [cart(1, 10, ["speed"]), cart(2, 20, [])],
    [cart(2, 10, ["velocity"]), cart(1, 10, ["speed"]), attempt(table, 12, 1, 1)],
  );
  expect(screen.getAllByText(/Cart motion · Attempt 1 · Partly correct/)).toHaveLength(2);
  expect(screen.getByText(/Cart motion · Attempt 2 · Correct/)).toBeTruthy();
  expect(screen.getAllByText(/speed · 2 · Check/)).toHaveLength(2);
  const help = screen.getAllByText(/Check one possible earlier step/);
  expect(help).toHaveLength(1);
  expect(help[0]).toHaveTextContent("Use signed displacement for average velocity");
  expect(help[0].closest("li")).toHaveTextContent("Cart motion · Attempt 2");
});

it("uses the latest line fit and its own residual week for each learner", () => {
  function survey(n: number, missed: string[]): Submission {
    const ids = ["slope", "intercept", "prediction", "residual", "reliability"];
    return {
      ...attempt("survey", n, ids.length - missed.length, ids.length, "transfer.v1"),
      transferReview: {
        row: 890,
        attempt: n,
        title: "Survey model",
        prompt: "Fit the line.",
        missed,
        parts: ids.map((label) => ({ label, rawAnswer: "2", isCorrect: !missed.includes(label) })),
      },
    };
  }
  const before = survey(2, ["slope", "residual"]);
  const zero = survey(3, ["slope", "residual"]);
  show([before], [before, zero], [zero, survey(4, [])]);
  expect(screen.getAllByText(/fitted line first/i)).toHaveLength(1);
  const note = screen.getByText(/week zero.*intercept/i);
  expect(note.closest("li")).toHaveTextContent("Survey model · Attempt 3 · Partly correct");
});

it("checks a missed velocity before speed only on the latest valid attempt", () => {
  const ids = ["initial", "horizontal", "vertical", "end", "speed", "final", "travel"];
  function velocity(n: number, missed: string[]): Submission {
    return {
      ...attempt("velocity", n, ids.length - missed.length, ids.length, "transfer.v1"),
      transferReview: {
        row: 967,
        attempt: n,
        title: "Cart velocity",
        prompt: "Compare the observations.",
        missed,
        parts: ids.map((label) => ({ label, rawAnswer: "2", isCorrect: !missed.includes(label) })),
      },
    };
  }
  const first = velocity(1, ["horizontal", "speed"]);
  const corrected = velocity(2, []);
  show([first], [first, corrected], [first, { ...corrected, transferReview: undefined }]);
  const notes = screen.getAllByText(/velocity components first/i);
  expect(notes).toHaveLength(1);
  const current = notes[0].closest("li")!;
  expect(current).toHaveTextContent("Cart velocity · Attempt 1 · Partly correct");
  expect(current).toHaveTextContent("horizontal · 2 · Check");
  expect(current).toHaveTextContent("speed · 2 · Check");
  expect(screen.getAllByText(/Check one possible earlier step/)).toHaveLength(2);
  expect(screen.getByText(/Cart velocity · Attempt 2 · Correct/)).toBeVisible();
});

it("keeps shared answers on the original attempt after a successful return and correction", () => {
  const first = cart(1, 10, ["speed"]);
  const [check] = recoveryChecks(860, ["speed"]);
  first.transferReview!.sharedSteps = [
    {
      title: check.title,
      earlierLesson: check.earlierLesson,
      responses: [
        { stage: "step", prompt: check.step.prompt, choice: "|3 − 0|", correct: false },
        { stage: "retry", prompt: check.retry.prompt, choice: "1 m/s", correct: false },
        { stage: "returnTask", prompt: check.returnTask.prompt, choice: "4 m/s", correct: true },
      ],
    },
  ];
  show([cart(2, 20, []), first], [cart(1, 11, ["speed"]), cart(2, 21, [])]);
  const shared = screen.getByText("Shared steps · " + check.title);
  const original = shared.closest("li")!;
  expect(original).toHaveTextContent("Cart motion · Attempt 1 · Partly correct");
  expect(original).not.toHaveTextContent("Attempt 2");
  expect(screen.queryByText(/Check one possible earlier step/)).toBeNull();
  const panel = shared.closest("details")!;
  expect(panel).not.toHaveAttribute("open");
  fireEvent.click(shared);
  expect(panel).toHaveTextContent(check.earlierLesson);
  expect(panel).toHaveTextContent("Both earlier answers were incorrect.");
  const answers = within(panel).getAllByRole("listitem");
  expect(answers).toHaveLength(3);
  for (const [i, label, q, answer] of [
    [0, "First answer", check.step, "|3 − 0| · Incorrect"],
    [1, "Retry", check.retry, "1 m/s · Incorrect"],
    [2, "Return problem", check.returnTask, "4 m/s · Correct"],
  ] as const) {
    expect(answers[i]).toHaveTextContent(label);
    expect(answers[i]).toHaveTextContent(q.prompt);
    expect(answers[i]).toHaveTextContent(answer);
  }
  expect(panel).not.toHaveTextContent(/mastered|credit awarded/i);
});

it("separates a shared step from a current suggestion without inventing a retry", () => {
  const first = cart(1, 10, ["speed", "velocity"]);
  const [check] = recoveryChecks(860, ["speed"]);
  first.transferReview!.sharedSteps = [
    {
      title: check.title,
      earlierLesson: check.earlierLesson,
      responses: [
        { stage: "step", prompt: check.step.prompt, choice: check.step.answer, correct: true },
        { stage: "returnTask", prompt: check.returnTask.prompt, choice: "2 m/s", correct: false },
      ],
    },
  ];
  show([first]);
  expect(screen.getAllByText(/Check one possible earlier step/)).toHaveLength(2);
  const shared = screen.getByText("Shared steps · " + check.title);
  fireEvent.click(shared);
  const panel = shared.closest("details")!;
  expect(panel).not.toHaveTextContent(/Both earlier answers|Retry|average velocity/);
  expect(panel).toHaveTextContent("2 m/s · Incorrect");
  expect(screen.getAllByText(/Shared steps ·/)).toHaveLength(1);
});

it("withholds unverified skill check scores and keeps the earlier result visible", () => {
  const earlier = cart(1, 10, ["speed"]);
  const next = cart(2, 20, ["velocity"]);
  show(
    [earlier, { ...next, score: 3, transferReview: undefined, feedback: "Full marks" }],
    [earlier, { ...next, score: 3 }],
  );
  expect(screen.getAllByText(/Cart motion · Attempt 1 · Partly correct/)).toHaveLength(2);
  expect(
    screen.queryByText(/Attempt 2 · Correct|Full marks|Check one possible earlier step/),
  ).toBeNull();
  expect(screen.getAllByText(/Cannot verify this result/)).toHaveLength(2);
});

it("does not reuse old transfer advice after a conflicting, invalid or unreadable attempt", () => {
  const old = cart(1, 10, ["speed"]);
  const next = cart(2, 20, ["velocity"]);
  show(
    [old, { ...next, score: 3 }],
    [old, { ...next, transferReview: undefined }],
    [old, { ...next, submittedAt: Number.NaN }],
    [old, { ...next, transferReview: { ...next.transferReview!, attempt: 1 } }],
    [old, cart(2, 5, ["velocity"])],
  );
  expect(screen.queryByText(/Check one possible earlier step/)).toBeNull();
});

it("shows a teacher the graph for the submitted attempt", () => {
  const result = cart(1, 10, []);
  show([
    {
      ...result,
      transferReview: {
        ...result.transferReview!,
        row: 873,
        curve: { min: -3, max: 3, coefficients: [2, 0, 0, -1], tails: true },
      },
    },
  ]);
  const graph = screen.getByRole("img", { name: /polynomial/i });
  expect(graph).toHaveAccessibleName(/0, 2/);
  expect(graph.querySelectorAll("polygon")).toHaveLength(2);
});

it("shows the teacher the submitted line segments and the coordinates in order", () => {
  const result = cart(1, 10, []);
  show([
    {
      ...result,
      transferReview: {
        ...result.transferReview!,
        row: 853,
        points: [
          [-3, -2],
          [-1, 5],
          [4, 0],
        ],
      },
    },
  ]);
  const graph = screen.getByRole("img", { name: /Output against input/ });
  expect(graph.closest("figure")).toHaveTextContent("(-3, -2), (-1, 5), (4, 0)");
  expect(graph.querySelectorAll("circle")).toHaveLength(3);
});

it("shows a teacher the original semi-log observations and scale", () => {
  const result = cart(1, 10, []);
  show([
    {
      ...result,
      transferReview: {
        ...result.transferReview!,
        row: 908,
        semiLog: {
          logBase: 2,
          xLabel: "Input",
          yLabel: "Output",
          points: [
            [0, 16],
            [2, 8],
            [4, 4],
            [6, 2],
            [8, 1],
          ],
        },
      },
    },
  ]);
  const graph = screen.getByRole("img", { name: /Output.*Input/ });
  expect(graph).toHaveAccessibleName(/\(0, 16\).*\(8, 1\)/);
  expect(graph.querySelectorAll("circle")).toHaveLength(5);
});

it("shows the original cycle on a numeric scale in the teacher review", () => {
  const result = cart(1, 10, []);
  show([
    {
      ...result,
      transferReview: {
        ...result.transferReview!,
        row: 915,
        wave: {
          pi: false,
          points: [
            [2, -1],
            [4, 2],
            [6, 5],
            [8, 2],
            [10, -1],
          ],
        },
      },
    },
  ]);
  const graph = screen.getByRole("img", { name: /Sinusoidal/ });
  expect(graph).toHaveAccessibleName(/2, -1.*6, 5.*10, -1/);
  expect(graph).not.toHaveTextContent("π");
  expect(graph.querySelectorAll("circle")).toHaveLength(5);
});

it("distinguishes the second skill from the first after the return problem", () => {
  const first = cart(1, 10, ["speed"]);
  first.transferReview!.sharedSteps = [
    {
      title: "Check the method",
      earlierLesson: "Original topic",
      responses: [
        { stage: "step", prompt: "First", choice: "1", correct: false },
        { stage: "retry", prompt: "Retry first", choice: "2", correct: true },
        { stage: "returnTask", prompt: "Return", choice: "3", correct: false },
        {
          stage: "step",
          prompt: "Second",
          choice: "4",
          correct: false,
          earlierLesson: "Additional topic",
        },
        { stage: "retry", prompt: "Retry second", choice: "5", correct: false },
      ],
    },
  ];
  show([first], []);
  const panel = screen.getByText("Shared steps · Check the method").closest("details")!;
  fireEvent.click(panel.querySelector("summary")!);
  const items = within(panel).getAllByRole("listitem");
  expect(items).toHaveLength(5);
  expect(items[3]).toHaveTextContent("Additional topic");
  expect(items[4]).toHaveTextContent("Both earlier answers were incorrect.");
  expect(items[1]).not.toHaveTextContent("Both earlier answers were incorrect.");
});
