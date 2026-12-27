import { readFileSync } from "node:fs";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import TeacherResponses from "@/app/teacher/gradebook/[student]/page";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  internal: { course: { getTeacherResponses: "responses", getTeacherPractice: "practice" } },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ sub: "teacher" });
});
function page(cursor?: string) {
  return TeacherResponses({
    params: Promise.resolve({ student: "learner" }),
    searchParams: Promise.resolve({ cursor }),
  });
}
it("requires a teacher before it reads any answers", async () => {
  mocks.auth.mockRejectedValueOnce(new Error("Sign in"));
  await expect(page()).rejects.toThrow("Sign in");
  expect(mocks.query).not.toHaveBeenCalled();
});

function guidedResponse() {
  const lesson = readFileSync(
    "curriculum/modules/unit-04-parameters-vectors-matrices/lesson-4-14/lesson.md",
    "utf8",
  );
  const prompt = lesson
    .split("## Guided Practice\n\n### Section: text")[1]
    .split("## Independent Practice")[0]
    .trim();
  return {
    _id: "match",
    createdAt: Date.parse("2026-12-20T23:59:59.987Z"),
    gradedAt: Date.parse("2026-12-21T00:00:01.234Z"),
    score: 0,
    maxScore: 3,
    feedback: "Check the model.",
    topic: "4.14",
    lessonTitle: "Matrices Modeling Transitions Between Two States",
    version: 3,
    phaseTitle: "Guided Practice",
    response: "My solution",
    prompts: [prompt],
  };
}

it("offers the teacher key and grade row only for the matching topic, phase, edition and original prompt", async () => {
  const row = guidedResponse();
  mocks.query.mockResolvedValueOnce({
    name: "Test",
    username: "test",
    isDone: true,
    page: [
      row,
      ...[
        { version: null },
        { version: 2 },
        { topic: "4.13" },
        { phaseTitle: "Reflection" },
        { prompts: ["Changed"] },
        { prompts: [...row.prompts, "Additional prompt"] },
      ].map((change, i) => ({ ...row, ...change, _id: String(i) })),
    ],
  });
  const { container } = render(await page());
  expect(screen.getByText("Version unavailable")).toBeVisible();
  expect(screen.getAllByText("Teacher key")).toHaveLength(1);
  const details = screen.getByText("Teacher key").closest("details")!;
  expect(details.open).toBe(false);
  expect(details).toHaveTextContent("Half of the water in North stays there");
  expect(details).not.toHaveTextContent("Both starting groups send");
  expect(container.querySelector(".katex-error")).toBeNull();
  const summary = screen.getByText("Export");
  expect(container.querySelector("main")?.lastElementChild).toBe(summary.closest("details"));
  expect(summary.closest("details")?.open).toBe(false);
  fireEvent.click(summary);
  expect(screen.getByText(/Student progress.*Review AP Precalculus grades/)).toBeVisible();
  expect(screen.getByRole("button", { name: "Copy evidence text" })).toBeEnabled();
  const grade = screen.getByRole("textbox", { name: "AP Precalculus grade row" });
  expect(grade).toHaveAttribute("readonly");
  expect(grade).toHaveValue(
    "APPC\t4.14\t3\tGuided Practice\t2026-12-20T23:59:59.987Z\t2026-12-21T00:00:01.234Z\t0\t3",
  );
});

it("copies valid fractional grades and excludes missing scores, invalid totals and unusable dates", async () => {
  const row = guidedResponse();
  mocks.query.mockResolvedValueOnce({
    name: "Test",
    username: "test",
    isDone: true,
    page: [
      { ...row, score: 1.5, maxScore: 1.5, gradedAt: row.createdAt },
      ...[
        { score: undefined },
        { score: -1 },
        { score: 4 },
        { maxScore: undefined },
        { maxScore: 0 },
        { maxScore: Infinity },
        { gradedAt: undefined },
        { gradedAt: row.createdAt - 1 },
        { createdAt: 0 },
      ].map((change, i) => ({ ...row, ...change, _id: String(i) })),
    ],
  });
  render(await page());
  expect(screen.getByLabelText("AP Precalculus grade row")).toHaveValue(
    "APPC\t4.14\t3\tGuided Practice\t2026-12-20T23:59:59.987Z\t2026-12-20T23:59:59.987Z\t1.5\t1.5",
  );
});

it("uses the signed teacher and renders the original version, both prompts and an empty score", async () => {
  mocks.query.mockResolvedValueOnce({
    name: "Student",
    username: "learner",
    page: [
      {
        _id: "answer",
        createdAt: 1,
        lessonTitle: "Rate of change",
        version: 1,
        phaseTitle: "Independent practice",
        response: "I divided the differences.",
        prompts: ["Find the slope.", "Explain the units."],
      },
    ],
    isDone: false,
    continueCursor: "next+/=",
  });
  render(await page("start"));
  expect(mocks.auth).toHaveBeenCalledWith("/teacher/gradebook/learner");
  expect(mocks.query).toHaveBeenCalledWith("responses", {
    teacherId: "teacher",
    learnerId: "learner",
    paginationOpts: { cursor: "start", numItems: 10 },
  });
  expect(screen.getByText(/version 1/i)).toBeInTheDocument();
  expect(screen.getByText("Find the slope.")).toBeInTheDocument();
  expect(screen.getByText("Explain the units.")).toBeInTheDocument();
  expect(screen.getByText("I divided the differences.")).toBeInTheDocument();
  expect(screen.getByLabelText("Score")).toHaveValue(null);
  expect(screen.queryByText("Export")).toBeNull();
  expect(screen.getByText("Awaiting review")).toBeInTheDocument();
  expect(screen.queryByText(/last graded|grading time unavailable/i)).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Older responses" })).toHaveAttribute(
    "href",
    "/teacher/gradebook/learner?cursor=next%2B%2F%3D",
  );
  expect(screen.getByRole("link", { name: "Newest responses" })).toHaveAttribute(
    "href",
    "/teacher/gradebook/learner",
  );
});

it("dates the latest score separately from the submission across UTC midnight", async () => {
  const createdAt = Date.parse("2026-12-20T23:59:59Z");
  const row = {
    createdAt,
    lessonTitle: "Rate of change",
    version: 1,
    phaseTitle: "Independent practice",
    response: "My solution",
    prompts: [],
    score: 0,
    maxScore: 3,
  };
  mocks.query.mockResolvedValueOnce({
    name: "Student",
    username: "learner",
    isDone: true,
    page: [
      { ...row, _id: "graded", gradedAt: createdAt + 2000 },
      { ...row, _id: "missing" },
      { ...row, _id: "reversed", gradedAt: createdAt - 1 },
      { ...row, _id: "invalid", gradedAt: Number.MAX_VALUE },
      { ...row, _id: "undated", createdAt: 0, gradedAt: createdAt + 2000 },
    ],
  });
  render(await page());
  expect(screen.getAllByText("Submitted 21 Dec 2026, 07:59:59 Beijing time")).toHaveLength(4);
  expect(screen.getByText("Submission time unavailable")).toBeInTheDocument();
  expect(screen.getAllByText("Score 0/3")).toHaveLength(5);
  expect(screen.getByText("Last graded 21 Dec 2026, 08:00:01 Beijing time")).toBeInTheDocument();
  expect(screen.getAllByText("Grading time unavailable")).toHaveLength(4);
  expect(screen.getByText(/a regrade replaces/i)).toHaveTextContent(/decision cutoff/i);
});

it("handles an empty last page and an inaccessible page without showing grades", async () => {
  mocks.query.mockResolvedValueOnce({
    name: "Student",
    username: "learner",
    page: [],
    isDone: true,
  });
  const view = render(await page());
  expect(screen.getByText(/no written responses/i)).toBeInTheDocument();
  expect(screen.queryByText("Older responses")).not.toBeInTheDocument();
  mocks.query.mockRejectedValueOnce(new Error("Forbidden"));
  view.rerender(await page());
  expect(screen.getByText(/could not open/i)).toBeInTheDocument();
  expect(screen.queryByLabelText("Score")).not.toBeInTheDocument();
});

it("exports only an explicit current recommendation on a partial grade", async () => {
  const { writtenPrompt, originalPrompt } = await import("@/lib/lesson-source");
  const { writtenChecks } = await import("@/lib/written-checks");
  const suggestion = writtenChecks["4.14"].title;
  const row = {
    ...guidedResponse(),
    phaseTitle: "Independent Practice",
    prompts: [writtenPrompt("4.14")],
    writtenReview: suggestion,
    canReviewWritten: true,
  };
  const rational = {
    ...row,
    topic: "1.8",
    prompts: [originalPrompt("1.8", "Independent Practice")],
    writtenReview: undefined,
    canReviewWritten: false,
    rationalReview: "zeros",
    canReviewRationalZeros: true,
  };
  const rows = [
    row,
    { ...row, score: 3 },
    { ...row, canReviewWritten: false },
    { ...row, writtenReview: "Edited" },
    { ...row, phaseTitle: "Guided Practice", prompts: guidedResponse().prompts },
    rational,
    { ...rational, score: 3 },
    { ...rational, canReviewRationalZeros: false },
  ];
  mocks.query.mockResolvedValueOnce({
    name: "Test",
    username: "test",
    isDone: true,
    page: rows.map((r, i) => ({ ...r, _id: String(i) })),
  });
  const { container } = render(await page());
  expect(container.querySelectorAll("textarea[readonly]")).toHaveLength(1);
  const summary = screen.getByText("Export");
  fireEvent.click(summary);
  const panel = within(summary.closest("details")!);
  const selector = panel.getByRole("combobox", { name: "Graded response" });
  expect(selector.querySelectorAll("option")).toHaveLength(rows.length);
  const grades = rows.map((_, i) => {
    fireEvent.change(selector, { target: { value: String(i) } });
    return (panel.getByLabelText("AP Precalculus grade row") as HTMLTextAreaElement).value.split(
      "\t",
    );
  });
  expect(grades.map((fields) => fields.slice(8))).toEqual([
    [suggestion],
    [],
    [],
    [],
    [],
    ["zeros"],
    [],
    [],
  ]);
  expect(grades.flat().join(" ")).not.toMatch(/My solution|Check the model/);
});

it("keeps the temporary key and recommendation on the selected response only", async () => {
  const { writtenPrompt } = await import("@/lib/lesson-source");
  const { writtenChecks } = await import("@/lib/written-checks");
  const suggestion = writtenChecks["4.14"].title;
  const selected = {
    ...guidedResponse(),
    phaseTitle: "Independent Practice",
    prompts: [writtenPrompt("4.14")],
    writtenReview: suggestion,
    canReviewWritten: true,
  };
  const show = (student: string, response: string) => {
    mocks.query.mockResolvedValueOnce({
      name: "Student",
      username: student,
      isDone: true,
      page: [
        { ...selected, _id: response },
        { ...guidedResponse(), _id: "other" },
      ],
    });
    return TeacherResponses({
      params: Promise.resolve({ student }),
      searchParams: Promise.resolve({}),
    });
  };
  const view = render(await show("first", "original"));
  const keys = () => screen.getAllByLabelText("Temporary review key (optional)");
  const rows = () => screen.getAllByLabelText("AP Precalculus grade row");
  const grade =
    "APPC\t4.14\t3\tIndependent Practice\t2026-12-20T23:59:59.987Z\t2026-12-21T00:00:01.234Z\t0\t3\t" +
    suggestion;
  expect(rows()[0]).toHaveValue(grade);
  fireEvent.change(keys()[0], { target: { value: "A_12" } });
  expect(rows()[0]).toHaveValue("@A_12\t" + grade);
  expect(keys()).toHaveLength(1);
  fireEvent.change(screen.getByLabelText("Graded response"), { target: { value: "other" } });
  expect(keys()[0]).toHaveValue("");
  expect(rows()[0]).toHaveValue(
    "APPC\t4.14\t3\tGuided Practice\t2026-12-20T23:59:59.987Z\t2026-12-21T00:00:01.234Z\t0\t3",
  );
  view.rerender(await show("second", "original"));
  expect(keys()[0]).toHaveValue("");
  expect(rows()[0]).toHaveValue(grade);
  fireEvent.change(keys()[0], { target: { value: "A_12" } });
  view.rerender(await show("second", "next"));
  expect(keys()[0]).toHaveValue("");
  expect(rows()[0]).toHaveValue(grade);
});

function practicePage(student = "learner", cursor?: string) {
  return TeacherResponses({
    params: Promise.resolve({ student }),
    searchParams: Promise.resolve({ cursor, practice: "1" }),
  });
}

const practiceHistory = {
  name: "Test learner",
  username: "testAccount",
  isDone: false,
  continueCursor: "older+/=",
  invalid: 1,
  page: [2, 1].map((attempt) => ({
    title: "Solve a polynomial inequality",
    row: 760,
    attempt,
    submittedAt: Date.parse("2026-12-20T23:59:59.987Z") + (attempt - 1) * 2000,
    score: attempt === 1 ? 2 : 4,
    maxScore: 4,
    missed: attempt === 1 ? ["lower", "signs"] : [],
  })),
};

it("keeps the residual week with its original attempt in teacher history", async () => {
  mocks.query.mockResolvedValueOnce({
    ...practiceHistory,
    page: practiceHistory.page.map((item) => ({
      ...item,
      attempt: item.attempt + 1,
      row: 890,
      title: "Survey",
      score: 3,
      maxScore: 5,
      missed: ["slope", "residual"],
    })),
  });
  render(await practicePage());
  const [zero, original] = screen.getAllByRole("listitem");
  expect(zero).toHaveTextContent(/Review of attempt 3.*week zero.*intercept/i);
  expect(zero).not.toHaveTextContent(/fitted line first/i);
  expect(original).toHaveTextContent(/Review of attempt 2.*fitted line first.*observation week/i);
});

it("keeps velocity guidance on the original attempt after a correction without changing the export", async () => {
  mocks.query.mockResolvedValueOnce({
    ...practiceHistory,
    page: practiceHistory.page.map((item) => ({
      ...item,
      title: "Cart velocity",
      row: 967,
      maxScore: 7,
      score: item.attempt === 1 ? 5 : 7,
      missed: item.attempt === 1 ? ["horizontal", "speed"] : [],
    })),
  });
  render(await practicePage());
  const [corrected, original] = screen.getAllByRole("listitem");
  expect(corrected).toHaveTextContent("Attempt 2 · 7/7");
  expect(corrected).not.toHaveTextContent(/velocity components first/i);
  expect(original).toHaveTextContent(/Review of attempt 1.*velocity components first/i);
  fireEvent.click(screen.getByText("Export"));
  expect(screen.getByLabelText("AP Precalculus practice rows")).toHaveValue(
    "APPC\ttransfer.v1\t2026-12-21T00:00:01.987Z\t967\t2\t7\t7\t-\n" +
      "APPC\ttransfer.v1\t2026-12-20T23:59:59.987Z\t967\t1\t5\t7\thorizontal,speed",
  );
});

it("exports only the scored practice fields and clears the review key on a page or learner change", async () => {
  mocks.query.mockResolvedValue(practiceHistory);
  const view = render(await practicePage());
  expect(mocks.auth).toHaveBeenCalledWith("/teacher/gradebook/learner");
  expect(mocks.query).toHaveBeenCalledWith("practice", {
    teacherId: "teacher",
    learnerId: "learner",
    paginationOpts: { cursor: null, numItems: 50 },
  });
  expect(screen.getByText("Test learner (testAccount)")).toBeVisible();
  const summary = screen.getByText("Export");
  expect(summary.closest("details")?.open).toBe(false);
  expect(view.container.querySelector("main")?.lastElementChild).toBe(summary.closest("details"));
  fireEvent.click(summary);
  expect(screen.getByText(/Student progress.*Review AP Precalculus practice/)).toBeVisible();
  expect(screen.getByText(/no mastery credit/)).toBeVisible();
  expect(screen.getByText(/Excluded attempts on this page · 1/)).toBeVisible();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent(
    /Solve a polynomial inequality.*Attempt 2.*4\/4.*21 Dec 2026, 08:00:01 Beijing time/,
  );
  const text = () => screen.getByLabelText("AP Precalculus practice rows");
  const key = () => screen.getByLabelText(/Temporary review key/);
  const first = "APPC\ttransfer.v1\t2026-12-21T00:00:01.987Z\t760\t2\t4\t4\t-";
  const second = "APPC\ttransfer.v1\t2026-12-20T23:59:59.987Z\t760\t1\t2\t4\tlower,signs";
  expect(text()).toHaveAttribute("readonly");
  expect(text()).toHaveValue(first + "\n" + second);
  expect(screen.getByRole("button", { name: "Copy evidence text" })).toBeEnabled();
  fireEvent.change(key(), { target: { value: "k_1" } });
  expect(text()).toHaveValue("@k_1\t" + first + "\n@k_1\t" + second);
  expect(screen.getByRole("link", { name: "Older practice" })).toHaveAttribute(
    "href",
    "/teacher/gradebook/learner?practice=1&cursor=older%2B%2F%3D",
  );
  view.rerender(await practicePage("learner", "older+/="));
  expect(key()).toHaveValue("");
  fireEvent.change(key(), { target: { value: "k_1" } });
  view.rerender(await practicePage("other", "older+/="));
  expect(key()).toHaveValue("");
  expect(screen.queryByLabelText("Score")).toBeNull();
});

it.each([
  [760, 13, 12, "signs", "Test signs between consecutive roots"],
  [776, 14, 14, "real", "Keep the real part"],
  [776, 25, 24, "real", "Keep the real part"],
] as const)(
  "separates a missed step on row %i attempt %i from its history",
  async (row, attempt, end, partId, title) => {
    const step = { title, earlierLesson: "Earlier lesson", partId, missedAt: 1, correct: 3 };
    mocks.query.mockResolvedValueOnce({
      ...practiceHistory,
      page: [
        {
          ...practiceHistory.page[0],
          row,
          attempt,
          score: 3,
          missed: [partId],
          stepProgress: [step],
        },
      ],
    });
    render(await practicePage());
    const item = screen.getByRole("listitem");
    expect(item).toHaveTextContent(`Missed on this attempt · ${title}`);
    expect(item).toHaveTextContent(`Step history · attempts 1–${end}`);
    expect(item).toHaveTextContent("Repeated questions do not change these counts.");
    expect(item).toHaveTextContent("3 of 3");
    expect(item).not.toHaveTextContent(/Last miss|Correct since then/);
  },
);

it.each([0, 1, 2])(
  "shows %i correct new problems for a missed step separately from transfer",
  async (correct) => {
    const [latest, older] = practiceHistory.page;
    const signStep = {
      title: "Test signs between consecutive roots",
      earlierLesson: "Integrated Math 3, Lesson 1.7",
      partId: "signs",
      missedAt: 4 - correct,
      correct,
    };
    mocks.query.mockResolvedValueOnce({
      ...practiceHistory,
      invalid: 0,
      page: [
        {
          ...latest,
          attempt: 4,
          score: correct ? 4 : 3,
          missed: correct ? [] : ["signs"],
          stepProgress: [
            signStep,
            {
              title: "Include boundary and isolated solutions",
              earlierLesson: signStep.earlierLesson,
              partId: "solution",
              missedAt: 1,
              correct: 3,
            },
          ],
        },
        { ...older, missed: ["signs", "solution"] },
      ],
    });
    render(await practicePage());
    const [current, prior] = screen.getAllByRole("listitem");
    expect(current).toHaveTextContent("Step practice");
    expect(current).toHaveTextContent("Each full question counts once.");
    expect(current).toHaveTextContent(
      "A correct step counts toward the goal only if the answers it uses are correct.",
    );
    expect(current).toHaveTextContent("Different questions can repeat the same step and answer.");
    expect(current).toHaveTextContent("The practice goal is 3 correct answers per step.");
    expect(current).toHaveTextContent(signStep.earlierLesson);
    const signs = screen.getByText(signStep.title).closest("section");
    expect(signs).toHaveTextContent(`Last miss on attempt ${signStep.missedAt}.`);
    expect(signs).toHaveTextContent(`Correct since then · ${correct} of 3`);
    expect(signs).toHaveTextContent("Ask the student to explain this step.");
    expect(signs).not.toHaveTextContent("separate work");
    const boundary = screen.getByText("Include boundary and isolated solutions").closest("section");
    expect(boundary).toHaveTextContent("Last miss on attempt 1.");
    expect(boundary).toHaveTextContent("Correct since then · 3 of 3");
    expect(boundary).toHaveTextContent("Check this step on separate work in a different context.");
    expect(prior).not.toHaveTextContent("Step practice");
    expect(screen.getByText(/no mastery credit/)).toBeVisible();
    expect(screen.getByLabelText("AP Precalculus practice rows")).toHaveValue(
      `APPC\ttransfer.v1\t2026-12-21T00:00:01.987Z\t760\t4\t${correct ? 4 : 3}\t4\t${correct ? "-" : "signs"}\n` +
        "APPC\ttransfer.v1\t2026-12-20T23:59:59.987Z\t760\t1\t2\t4\tsigns,solution",
    );
  },
);

it("continues through a practice page with no skill checks", async () => {
  mocks.query.mockResolvedValueOnce({ ...practiceHistory, page: [], invalid: 0 });
  render(await practicePage("learner", "next"));
  expect(mocks.query).toHaveBeenCalledWith("practice", {
    teacherId: "teacher",
    learnerId: "learner",
    paginationOpts: { cursor: "next", numItems: 50 },
  });
  expect(screen.getByText("No skill checks on this page.")).toBeVisible();
  expect(screen.getByRole("link", { name: "Older practice" })).toHaveAttribute(
    "href",
    "/teacher/gradebook/learner?practice=1&cursor=older%2B%2F%3D",
  );
  expect(screen.getByRole("link", { name: "Newest practice" })).toHaveAttribute(
    "href",
    "/teacher/gradebook/learner?practice=1",
  );
  expect(screen.queryByLabelText("AP Precalculus practice rows")).toBeNull();
  expect(screen.queryByText("Export")).toBeNull();
});

it("ends the practice history at the last page and withholds results after access changes", async () => {
  mocks.auth.mockRejectedValueOnce(new Error("Sign in"));
  await expect(practicePage()).rejects.toThrow("Sign in");
  expect(mocks.query).not.toHaveBeenCalled();
  mocks.query.mockResolvedValueOnce({ ...practiceHistory, isDone: true, invalid: 0 });
  const view = render(await practicePage());
  expect(screen.queryByRole("link", { name: "Older practice" })).toBeNull();
  mocks.query.mockRejectedValueOnce(new Error("Private error"));
  view.rerender(await practicePage());
  expect(screen.getByRole("alert")).toHaveTextContent("Could not open these skill checks");
  expect(screen.queryByText(/Private error/)).toBeNull();
  expect(screen.queryByLabelText("AP Precalculus practice rows")).toBeNull();
  expect(screen.queryByText("Export")).toBeNull();
});

it("shows shared answers on an older practice page but keeps the exported row free of step answers", async () => {
  const older = practiceHistory.page[1];
  mocks.query.mockResolvedValueOnce({
    ...practiceHistory,
    invalid: 0,
    isDone: true,
    page: [
      {
        ...older,
        sharedSteps: [
          {
            title: "Read the signs",
            earlierLesson: "IM3 Lesson 3.2",
            responses: [
              {
                stage: "step",
                prompt: "What is the sign of the product?",
                choice: "Negative",
                correct: true,
              },
              {
                stage: "returnTask",
                prompt: "Which interval has a positive product?",
                choice: "Between the roots",
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  });
  render(await practicePage("learner", "older"));
  fireEvent.click(screen.getByText("Shared steps · Read the signs"));
  expect(screen.getByText("IM3 Lesson 3.2")).toBeVisible();
  expect(screen.getByText(/Student answer · Between the roots · Incorrect/)).toBeVisible();
  expect(screen.getByLabelText("AP Precalculus practice rows")).toHaveValue(
    "APPC\ttransfer.v1\t2026-12-20T23:59:59.987Z\t760\t1\t2\t4\tlower,signs",
  );
});

it.each([
  [
    "Guided Practice",
    "**Authored practice:** These tasks are not recovered Passwater examples.\n\n",
  ],
  [
    "Independent Practice",
    "**Authored practice:** This table is not a recovered Passwater example. ",
  ],
  ["Reflection", "**Authored exit ticket:** This table is not a recovered Passwater example. "],
])("keeps the Topic 1.1 %s key only for the two exact wordings", async (phaseTitle, prefix) => {
  const { teacherKey } = await import("@/app/teacher/gradebook/[student]/teacherKey");
  const { originalPrompt } = await import("@/lib/lesson-source");
  const prompt = originalPrompt("1.1", phaseTitle)!;
  const row = { topic: "1.1", phaseTitle, version: 4, prompts: [prompt] };
  const key = teacherKey(row);
  expect(key).toBeTruthy();
  const saved =
    prefix +
    prompt
      .replace("**Exit ticket.** ", "")
      .replace(
        "This question does not count toward Topic 1.1 mastery.",
        "This preview does not supply Topic 1.1 mastery evidence.",
      );
  expect(teacherKey({ ...row, prompts: [saved] })).toEqual(key);
  expect(teacherKey({ ...row, prompts: [saved + " New condition."] })).toBeNull();
  expect(teacherKey({ ...row, prompts: [saved], version: 3 })).toBeNull();
});

it("requests only the selected response and offers a return to the full history", async () => {
  mocks.query.mockResolvedValueOnce({
    name: "Student",
    username: "account",
    page: [guidedResponse()],
    isDone: true,
  });
  render(
    await TeacherResponses({
      params: Promise.resolve({ student: "learner" }),
      searchParams: Promise.resolve({ response: "selected" }),
    }),
  );
  expect(mocks.query).toHaveBeenCalledWith(
    "responses",
    expect.objectContaining({ teacherId: "teacher", learnerId: "learner", responseId: "selected" }),
  );
  expect(screen.getByRole("link", { name: "All written responses" })).toHaveAttribute(
    "href",
    "/teacher/gradebook/learner",
  );
  expect(screen.getByRole("link", { name: "Teacher dashboard" })).toHaveAttribute(
    "href",
    "/teacher/dashboard",
  );
});

it("shows separate counts for the two polar ray directions to the teacher", async () => {
  const shared = { earlierLesson: "AP Precalculus, Topic 3.13", partId: "ray" };
  mocks.query.mockResolvedValueOnce({
    ...practiceHistory,
    page: [
      {
        ...practiceHistory.page[0],
        row: 925,
        title: "Construct a polar graph and trace its path",
        attempt: 12,
        score: 6,
        maxScore: 6,
        missed: [],
        stepProgress: [
          {
            ...shared,
            title: "Locate a negative radius on the opposite ray",
            missedAt: 8,
            correct: 0,
          },
          { ...shared, title: "Keep a positive radius on the input ray", missedAt: 9, correct: 3 },
        ],
      },
    ],
  });
  render(await practicePage());
  const item = screen.getByRole("listitem");
  expect(item).toHaveTextContent(/Questions 1–8.*negative radius.*9–12.*positive radius/);
  expect(item).toHaveTextContent(/opposite ray.*0 of 3.*input ray.*3 of 3/);
});

it("asks for a fresh parabola when fewer than three vertex checks remain", async () => {
  mocks.query.mockResolvedValueOnce({
    ...practiceHistory,
    page: [
      {
        ...practiceHistory.page[0],
        row: 932,
        title: "Complete squares and identify the resulting graph",
        attempt: 11,
        score: 5,
        maxScore: 5,
        missed: [],
        stepProgress: [
          {
            title: "Find the vertex height after completing the square",
            earlierLesson: "Integrated Math 2, Lesson 12.5",
            partId: "k",
            missedAt: 3,
            correct: 2,
          },
        ],
      },
    ],
  });
  render(await practicePage());
  const item = screen.getByRole("listitem");
  expect(item).toHaveTextContent("Later correct vertex heights · 2.");
  expect(item).toHaveTextContent("Use a new parabola to check it again.");
  expect(item).not.toHaveTextContent(/goal is 3|2 of 3/);
});

it.each([
  [928, "landing", /height rules repeat.*7 − t/i],
  [929, "upright", /same secant type.*same point/i],
] as const)("shows the teacher a fresh check for %i %s", async (row, partId, note) => {
  mocks.query.mockResolvedValueOnce({
    ...practiceHistory,
    page: [
      {
        ...practiceHistory.page[0],
        row,
        attempt: 4,
        score: 6,
        maxScore: 6,
        missed: [],
        stepProgress: [
          {
            title: "Check motion",
            earlierLesson: "Integrated Math 1, Lesson 4.2",
            partId,
            missedAt: 1,
            correct: 3,
          },
        ],
      },
    ],
  });
  render(await practicePage());
  const item = screen.getByRole("listitem");
  expect(item).toHaveTextContent("3 of 3");
  expect(item).toHaveTextContent(note);
});
