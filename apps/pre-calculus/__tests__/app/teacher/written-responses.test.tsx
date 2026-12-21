import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import TeacherResponses from "@/app/teacher/gradebook/[student]/page";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  internal: { course: { getTeacherResponses: "responses" } },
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
  const summary = screen.getByText("Review this grade in the high school report");
  expect(summary.closest("details")?.open).toBe(false);
  fireEvent.click(summary);
  expect(screen.getByText(/Student progress.*Review AP Precalculus grades/)).toBeVisible();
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
  expect(screen.getAllByText("Submitted 2026-12-20 23:59:59 UTC")).toHaveLength(4);
  expect(screen.getByText("Submission time unavailable")).toBeInTheDocument();
  expect(screen.getAllByText("Score 0/3")).toHaveLength(5);
  expect(screen.getByText("Last graded 2026-12-21 00:00:01 UTC")).toBeInTheDocument();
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
  const grades = Array.from(container.querySelectorAll("textarea[readonly]"), (field) =>
    (field as HTMLTextAreaElement).value.split("\t"),
  );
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
  expect(keys()[1]).toHaveValue("");
  expect(rows()[1]).toHaveValue(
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
