import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { expectReportDownload } from "@/__tests__/fixtures/exports/expectReportDownload";
import Dashboard from "@/app/teacher/[course]/review/page";
import { teacherReview } from "@/app/teacher/[course]/review/review";
import Gradebook from "@/app/teacher/[course]/review/gradebook/page";
import Responses from "@/app/teacher/[course]/review/gradebook/[student]/page";
import { POST } from "@/app/api/precalc/teacher/course/route";
import { originalPrompt, writtenPrompt } from "@/lib/precalc/lesson-source";
import { writtenChecks } from "@/lib/precalc/written-checks";

const { query, write, session, refresh } = vi.hoisted(() => ({
  query: vi.fn(),
  write: vi.fn(),
  session: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
  notFound: () => {
    throw new Error("Not found");
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: session,
  requireTeacherRequestClaims: session,
}));
vi.mock("@/lib/courses/catalog", () => ({
  availableCourses: [{ courseKey: "precalc" }, { courseKey: "im3" }],
  enrolledCourses: async () => [{ courseKey: "precalc" }, { courseKey: "im3" }],
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  fetchInternalMutation: write,
  internal: {
    auth: { listCourseAccess: "access" },
    precalc: {
      course: {
        getTeacherData: "roster",
        getTopic11TeacherCandidates: "candidates",
        getPendingResponses: "pending",
        getTeacherResponses: "responses",
        getTeacherPractice: "practice",
        gradeResponse: "grade",
      },
    },
  },
}));
beforeEach(() => {
  vi.clearAllMocks();
  session.mockResolvedValue({ sub: "teacher" });
  query.mockReset();
});
afterEach(() => vi.unstubAllGlobals());

const params = Promise.resolve({ course: "precalc", student: "student" });
const path = "/teacher/precalc/review/gradebook/student";
const responses = (searchParams: Record<string, string> = {}, student = "student") =>
  Responses({
    params: Promise.resolve({ course: "precalc", student }),
    searchParams: Promise.resolve(searchParams),
  });
const classes = [
  { _id: "a", name: "Morning" },
  { _id: "b", name: "Afternoon" },
];
const enrollments = classes.map(({ _id }) => ({
  _id,
  classId: _id,
  studentId: "student",
  status: "active",
  enrolledAt: 1,
}));
const learner = { name: "Learner", username: "alias" };
const student = { ...learner, id: "student", pending: null, submissions: [] };
const createdAt = Date.parse("2026-12-20T23:59:59Z");

it("limits simultaneous reads and keeps each active student and response in order", async () => {
  const ids = Array.from({ length: 41 }, (_, i) => "student-" + i);
  const roster = [
    ...ids.map((studentId) => ({ ...enrollments[0], studentId })),
    { ...enrollments[1], studentId: ids[0] },
    { ...enrollments[1], studentId: "former", status: "inactive" },
  ];
  let active = 0;
  let peak = 0;
  query.mockImplementation(async (ref, args) => {
    peak = Math.max(peak, ++active);
    await Promise.resolve();
    active--;
    if (ref === "pending") {
      const last = args.paginationOpts.cursor === "next";
      return {
        page: [{ id: args.learnerId + (last ? "-last" : "-first") }],
        isDone: last,
        continueCursor: "next",
      };
    }
    return {
      classes,
      enrollments: roster,
      students: args.reviewIds.map((id: string) => ({ ...student, id })),
    };
  });

  const data = await teacherReview("teacher");
  expect(data.students).toEqual(
    ids.map((id) => ({
      ...student,
      id,
      pending: [{ id: id + "-first" }, { id: id + "-last" }],
    })),
  );
  expect(peak).toBeLessThanOrEqual(4);
});

it("checks the signed teacher and course before reading any student work", async () => {
  session.mockRejectedValueOnce(new Error("Sign in"));
  await expect(responses()).rejects.toThrow("Sign in");
  await expect(Dashboard({ params: Promise.resolve({ course: "im3" }) })).rejects.toThrow(
    "Not found",
  );
  expect(query).not.toHaveBeenCalled();
});

it.each([
  ["dashboard", Dashboard],
  ["gradebook", Gradebook],
] as const)(
  "links each pending answer once and removes the confirmed introduction on %s",
  async (_name, Page) => {
    const candidate = {
      learnerId: "student",
      learnerName: "Learner",
      submissionId: "source",
      acknowledgedAt: createdAt,
      lessonLabel: "Change in Tandem",
      classChoices: [{ classId: "b", className: "Afternoon" }],
    };
    query.mockImplementation(async (ref, args) => {
      if (ref === "candidates") return [candidate];
      if (ref === "pending") {
        const last = args.paginationOpts.cursor === "next";
        return {
          page: [{ id: last ? "late" : "first", createdAt: createdAt + Number(last) }],
          isDone: last,
          continueCursor: "next",
        };
      }
      return { classes, enrollments, students: args.reviewIds.length ? [{ ...student }] : [] };
    });
    const send = vi.fn().mockResolvedValue(Response.json({ delivery: "new" }));
    vi.stubGlobal("fetch", send);
    render(await Page({ params }));
    const reads = query.mock.calls.filter(([ref]) => ref === "roster").map(([, args]) => args);
    expect(reads.map((args) => args.reviewIds)).toEqual([[], ["student"], []]);
    expect(reads[0]).toMatchObject({ teacherId: "teacher", asOf: expect.any(Number) });
    expect(new Set(reads.map((args) => args.asOf)).size).toBe(1);
    expect(query).toHaveBeenCalledWith("pending", {
      teacherId: "teacher",
      learnerId: "student",
      paginationOpts: { cursor: "next", numItems: 50 },
    });
    expect(query).toHaveBeenCalledWith("candidates", { teacherId: "teacher" });
    const review = within(screen.getByRole("region", { name: "To review" }));
    expect(
      review.getAllByRole("link", { name: /alias/ }).map((a) => a.getAttribute("href")),
    ).toEqual([path + "?response=first", path + "?response=late"]);
    expect(review.getByRole("link", { name: /Review introduction/ })).toHaveAttribute(
      "href",
      "#introduction-source",
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirm that you taught this" }));
    await screen.findByText("Saved");
    expect(review.queryByRole("link", { name: /Review introduction/ })).toBeNull();
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
      action: "recordTopic11Exposure",
      studentId: "student",
      classId: "b",
      submissionId: "source",
    });
  },
);

it("withholds pending work after a withdrawal during the read", async () => {
  let withdrawn = false;
  query.mockImplementation(async (ref, args) => {
    if (ref === "candidates") return [];
    if (ref === "pending") {
      withdrawn = true;
      return { page: [{ id: "private", createdAt }], isDone: true };
    }
    return {
      classes,
      enrollments: withdrawn ? [] : enrollments,
      students: args.reviewIds.length ? [{ ...student }] : [],
    };
  });
  await expect(Dashboard({ params })).rejects.toThrow(/roster/);
  expect(withdrawn).toBe(true);
});

const row = {
  _id: "first",
  createdAt,
  lessonTitle: "Matrices",
  topic: "4.14",
  version: 3,
  phaseTitle: "Independent Practice",
  prompts: [writtenPrompt("4.14")],
  response: "The first state is unchanged.",
  canReviewWritten: true,
};
const grade = {
  ...row,
  score: 0,
  maxScore: 3,
  feedback: "Check the model.",
  gradedAt: createdAt + 2000,
  writtenReview: writtenChecks["4.14"].title,
};
const show = (...page: object[]) => query.mockResolvedValueOnce({ ...learner, isDone: true, page });

it("reviews a selected answer, keeps feedback out of the export and clears the recommendation on correction", async () => {
  show(grade);
  const view = render(await responses({ response: "first" }));
  expect(session).toHaveBeenCalledWith(path);
  expect(query).toHaveBeenCalledWith("responses", {
    teacherId: "teacher",
    learnerId: "student",
    responseId: "first",
    paginationOpts: { cursor: null, numItems: 10 },
  });
  expect(screen.getByRole("link", { name: "All written responses" })).toHaveAttribute("href", path);
  expect(screen.getByText(row.response)).toBeVisible();
  expect(screen.getByText("Submitted 21 Dec 2026, 07:59:59 Beijing time")).toBeVisible();
  expect(screen.getByText("Last graded 21 Dec 2026, 08:00:01 Beijing time")).toBeVisible();
  const exported = () => screen.getByLabelText("AP Precalculus grade row");
  const prefix = "APPC\t4.14\t3\tIndependent Practice\t2026-12-20T23:59:59.000Z\t";
  expect(exported()).toHaveValue(prefix + "2026-12-21T00:00:01.000Z\t0\t3\t" + grade.writtenReview);
  expect(screen.getByRole("checkbox")).toBeChecked();
  const feedback = screen.getByLabelText("Feedback");
  expect(feedback).toHaveValue(grade.feedback);
  fireEvent.change(feedback, { target: { value: "Corrected." } });
  fireEvent.change(screen.getByLabelText("Score"), { target: { value: "3" } });
  expect(screen.getByRole("checkbox")).not.toBeChecked();
  expect(screen.getByRole("checkbox")).toBeDisabled();
  query.mockResolvedValueOnce([{ courseKey: "precalc", status: "active" }]);
  vi.stubGlobal("fetch", (url: string, init: RequestInit) =>
    POST(new Request("https://school.example" + url, init)),
  );
  fireEvent.click(screen.getByRole("button", { name: "Save grade" }));
  await screen.findByText("Grade saved.");
  expect(write).toHaveBeenCalledWith("grade", {
    teacherId: "teacher",
    responseId: "first",
    score: 3,
    maxScore: 3,
    feedback: "Corrected.",
  });
  expect(refresh).toHaveBeenCalledOnce();
  show({ ...grade, score: 3, gradedAt: createdAt + 5000, feedback: "Corrected." });
  view.rerender(await responses({ response: "first" }));
  expect(exported()).toHaveValue(prefix + "2026-12-21T00:00:04.000Z\t3\t3");
});

it("limits teacher keys to exact prompts and editions and exports only valid dated scores", async () => {
  show(
    grade,
    ...[
      { version: 2 },
      { prompts: ["Changed."] },
      { score: 4 },
      { gradedAt: createdAt - 1 },
      { score: undefined },
    ].map((change, i) => ({ ...grade, _id: String(i), ...change })),
  );
  render(await responses());
  expect(screen.getAllByText("Teacher key")).toHaveLength(4);
  expect(screen.getByText("Awaiting review")).toBeVisible();
  expect(screen.getAllByLabelText("Score").at(-1)).toHaveValue(null);
  expect(screen.getByLabelText("Graded response").querySelectorAll("option")).toHaveLength(1);
});

it("exports a fractional grade with its exact time and excludes unusable scores and dates", async () => {
  const at = createdAt + 987;
  show(
    { ...grade, score: 1.5, maxScore: 1.5, createdAt: at, gradedAt: at },
    ...[
      { score: -1 },
      { maxScore: undefined },
      { maxScore: 0 },
      { maxScore: Infinity },
      { gradedAt: undefined },
      { gradedAt: Number.MAX_VALUE },
      { createdAt: 0 },
    ].map((change, i) => ({ ...grade, _id: String(i), ...change })),
  );
  render(await responses());
  fireEvent.click(screen.getByText("Export"));
  expect(screen.getByLabelText("Graded response").querySelectorAll("option")).toHaveLength(1);
  const exported = screen.getByLabelText("AP Precalculus grade row");
  expectReportDownload(exported, "Review AP Precalculus grades");
  expect(exported).toHaveAttribute("readonly");
  expect(exported).toHaveValue(
    "APPC\t4.14\t3\tIndependent Practice\t2026-12-20T23:59:59.987Z\t2026-12-20T23:59:59.987Z\t1.5\t1.5",
  );
});

it("exports only the current recommendation for a partial grade", async () => {
  const rational = {
    ...grade,
    topic: "1.8",
    prompts: [originalPrompt("1.8", "Independent Practice")],
    canReviewWritten: false,
    writtenReview: undefined,
    canReviewRationalZeros: true,
    rationalReview: "zeros",
  };
  const answers = [
    { ...grade, writtenReview: "Edited" },
    rational,
    { ...rational, score: 3 },
    { ...rational, canReviewRationalZeros: false },
  ];
  show(...answers.map((answer, i) => ({ ...answer, _id: String(i) })));
  render(await responses());
  const selector = screen.getByLabelText("Graded response");
  expect(
    answers.map((_, i) => {
      fireEvent.change(selector, { target: { value: String(i) } });
      const text = screen.getByLabelText<HTMLTextAreaElement>("AP Precalculus grade row");
      return text.value.split("\t").slice(8);
    }),
  ).toEqual([[], ["zeros"], [], []]);
});

it("keeps a temporary key and recommendation with the selected written response", async () => {
  const second = { ...grade, _id: "second", score: 2, canReviewWritten: false };
  show(grade, second);
  const view = render(await responses());
  const key = () => screen.getByLabelText(/Temporary review key/);
  const select = () => screen.getByLabelText("Graded response");
  const exported = () => screen.getByLabelText("AP Precalculus grade row");
  const prefix =
    "APPC\t4.14\t3\tIndependent Practice\t2026-12-20T23:59:59.000Z\t2026-12-21T00:00:01.000Z\t";
  fireEvent.change(key(), { target: { value: "A_12" } });
  expect(exported()).toHaveValue("@A_12\t" + prefix + "0\t3\t" + grade.writtenReview);
  fireEvent.change(select(), { target: { value: second._id } });
  expect(key()).toHaveValue("");
  expect(exported()).toHaveValue(prefix + "2\t3");
  // Keep the same response IDs so each change must clear the selection on its own.
  for (const student of ["student", "other"]) {
    fireEvent.change(select(), { target: { value: second._id } });
    fireEvent.change(key(), { target: { value: "B_27" } });
    show(grade, second);
    view.rerender(await responses({ cursor: "older" }, student));
    expect(select()).toHaveValue(grade._id);
    expect(key()).toHaveValue("");
    expect(exported()).toHaveValue(prefix + "0\t3\t" + grade.writtenReview);
  }
});

it("copies all valid grades on this page and clears the key on selection, page or student changes", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", Object.create(navigator, { clipboard: { value: { writeText } } }));
  const second = {
    ...grade,
    _id: "second",
    createdAt: createdAt - 1,
    gradedAt: createdAt + 987,
    score: 1.5,
    maxScore: 1.5,
  };
  show(grade, { ...grade, _id: "invalid", gradedAt: createdAt - 1 }, second);
  const view = render(await responses());
  fireEvent.click(screen.getByText("Export"));
  const key = () => screen.getByLabelText(/Temporary review key/);
  const select = (value: string) =>
    fireEvent.change(screen.getByLabelText("Graded response"), { target: { value } });
  const selectAll = () =>
    select(screen.getByText<HTMLOptionElement>("All valid grades on this page").value);
  const rows = [
    "APPC\t4.14\t3\tIndependent Practice\t2026-12-20T23:59:59.000Z\t2026-12-21T00:00:01.000Z\t0\t3\t" +
      grade.writtenReview,
    "APPC\t4.14\t3\tIndependent Practice\t2026-12-20T23:59:58.999Z\t2026-12-20T23:59:59.987Z\t1.5\t1.5",
  ];
  fireEvent.change(key(), { target: { value: "A_12" } });
  selectAll();
  expect(key()).toHaveValue("");
  expect(screen.getByLabelText("AP Precalculus grade rows")).toHaveValue(rows.join("\n"));
  fireEvent.change(key(), { target: { value: "B_27" } });
  fireEvent.click(screen.getByRole("button", { name: "Copy evidence text" }));
  expect(writeText).toHaveBeenCalledWith(rows.map((line) => "@B_27\t" + line).join("\n"));
  expect(await screen.findByText("Evidence text copied.")).toBeVisible();
  select(second._id);
  expect(key()).toHaveValue("");
  expect(screen.getByLabelText("AP Precalculus grade row")).toHaveValue(rows[1]);
  expect(screen.queryByText("Evidence text copied.")).toBeNull();
  for (const student of ["student", "other"]) {
    selectAll();
    fireEvent.change(key(), { target: { value: "C_38" } });
    show(grade, second);
    view.rerender(await responses({ cursor: "older" }, student));
    fireEvent.click(screen.getByText("Export"));
    expect(key()).toHaveValue("");
    expect(screen.getByLabelText("AP Precalculus grade row")).toHaveValue(rows[0]);
  }
});

it("keeps step history and shared answers out of the practice export", async () => {
  const title = "Test signs between consecutive roots";
  const earlierLesson = "Integrated Math 3, Lesson 1.7";
  query.mockResolvedValueOnce({
    ...learner,
    isDone: true,
    invalid: 0,
    page: [
      {
        title: "Solve a polynomial inequality",
        row: 760,
        attempt: 13,
        submittedAt: createdAt,
        score: 3,
        maxScore: 4,
        missed: ["signs"],
        stepProgress: [{ title, earlierLesson, partId: "signs", missedAt: 1, correct: 3 }],
        sharedSteps: [
          {
            title,
            earlierLesson,
            responses: [
              { stage: "step", prompt: "What is the sign?", choice: "Negative", correct: true },
            ],
          },
        ],
      },
    ],
  });
  render(await responses({ practice: "1", cursor: "older" }));
  const item = screen.getByText("Solve a polynomial inequality").closest("li");
  expect(item).toHaveTextContent("Missed on this attempt · " + title);
  expect(item).toHaveTextContent("Step history · attempts 1–12");
  expect(item).toHaveTextContent("Correct answers · 3 of 3");
  fireEvent.click(screen.getByText("Shared steps · " + title));
  expect(screen.getByText(/Student answer · Negative · Correct/)).toBeVisible();
  const exported = screen.getByLabelText("AP Precalculus practice rows");
  expectReportDownload(exported, "Review AP Precalculus practice");
  expect(exported).toHaveValue("APPC\ttransfer.v1\t2026-12-20T23:59:59.000Z\t760\t13\t3\t4\tsigns");
});

it("shows verified practice but omits a skill with an invalid latest attempt from every export", async () => {
  const blocked = {
    title: "Cart velocity",
    row: 967,
    attempt: 1,
    score: 5,
    maxScore: 7,
    missed: ["horizontal", "speed"],
    submittedAt: createdAt,
    exportBlocked: true,
  };
  const valid = {
    title: "Solve a polynomial inequality",
    row: 760,
    attempt: 1,
    score: 3,
    maxScore: 4,
    missed: ["signs"],
    submittedAt: createdAt,
  };
  query.mockResolvedValueOnce({ ...learner, isDone: true, invalid: 1, page: [blocked, valid] });
  const view = render(await responses({ practice: "1" }));
  const item = screen.getByText("Cart velocity").closest("li");
  expect(item).toHaveTextContent("Attempt 1 · 5/7");
  expect(item).toHaveTextContent(/could not verify the latest attempt/i);
  expect(item).toHaveTextContent(/export excludes this skill/i);
  expect(item).toHaveTextContent("skill 967");
  expect(screen.getByText(/Excluded attempts on this page/)).toBeVisible();
  expect(screen.getByLabelText("AP Precalculus practice rows")).toHaveValue(
    "APPC\ttransfer.v1\t2026-12-20T23:59:59.000Z\t760\t1\t3\t4\tsigns",
  );

  query.mockResolvedValueOnce({ ...learner, isDone: true, invalid: 0, page: [blocked] });
  view.rerender(await responses({ practice: "1", cursor: "older" }));
  expect(screen.getByText("Cart velocity")).toBeVisible();
  expect(screen.getByText(/export excludes this skill/i)).toBeVisible();
  expect(screen.queryByText("Export")).toBeNull();
  expect(screen.queryByLabelText("AP Precalculus practice rows")).toBeNull();
});

it("separates the original missed step from the corrected practice and removes the export on lost access", async () => {
  const attempt = { title: "Cart velocity", row: 967, maxScore: 7 };
  query.mockResolvedValue({
    ...learner,
    isDone: false,
    continueCursor: "next+/=",
    invalid: 0,
    page: [
      { ...attempt, attempt: 2, score: 7, missed: [], submittedAt: createdAt + 2000 },
      { ...attempt, attempt: 1, score: 5, missed: ["horizontal", "speed"], submittedAt: createdAt },
    ],
  });
  const view = render(await responses({ practice: "1" }));
  const [corrected, original] = screen.getAllByRole("listitem");
  expect(corrected).not.toHaveTextContent(/velocity components first/i);
  expect(original).toHaveTextContent(/Review of attempt 1.*velocity components first/i);
  expect(screen.getByText(/These scores are not grades/)).toBeVisible();
  const rows = [
    "APPC\ttransfer.v1\t2026-12-21T00:00:01.000Z\t967\t2\t7\t7\t-",
    "APPC\ttransfer.v1\t2026-12-20T23:59:59.000Z\t967\t1\t5\t7\thorizontal,speed",
  ];
  const exported = () => screen.getByLabelText("AP Precalculus practice rows");
  expect(exported()).toHaveValue(rows.join("\n"));
  expect(screen.getByRole("link", { name: "Older practice" })).toHaveAttribute(
    "href",
    path + "?practice=1&cursor=next%2B%2F%3D",
  );
  const key = () => screen.getByLabelText(/Temporary review key/);
  for (const student of ["student", "other"]) {
    fireEvent.change(key(), { target: { value: "A_12" } });
    expect(exported()).toHaveValue(rows.map((line) => "@A_12\t" + line).join("\n"));
    view.rerender(await responses({ practice: "1", cursor: "next+/=" }, student));
    expect(key()).toHaveValue("");
    expect(exported()).toHaveValue(rows.join("\n"));
  }
  query.mockRejectedValueOnce(new Error("Private details"));
  view.rerender(await responses({ practice: "1", cursor: "next+/=" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Could not open");
  expect(screen.queryByText("Export")).toBeNull();
  expect(screen.queryByText("Private details")).toBeNull();
});
