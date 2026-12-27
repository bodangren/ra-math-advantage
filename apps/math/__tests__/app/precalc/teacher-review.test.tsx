import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import Dashboard from "@/app/teacher/[course]/review/page";
import Gradebook from "@/app/teacher/[course]/review/gradebook/page";
import Responses from "@/app/teacher/[course]/review/gradebook/[student]/page";
import { POST } from "@/app/api/precalc/teacher/course/route";
import { writtenPrompt } from "@/lib/precalc/lesson-source";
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
const responses = (searchParams: Record<string, string> = {}) =>
  Responses({ params, searchParams: Promise.resolve(searchParams) });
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

it("separates the original missed step from the corrected practice and removes the export on lost access", async () => {
  const attempt = { title: "Cart velocity", row: 967, maxScore: 7 };
  query.mockResolvedValueOnce({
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
  expect(screen.getByText(/no mastery credit/)).toBeVisible();
  expect(screen.getByLabelText("AP Precalculus practice rows")).toHaveValue(
    "APPC\ttransfer.v1\t2026-12-21T00:00:01.000Z\t967\t2\t7\t7\t-\nAPPC\ttransfer.v1\t2026-12-20T23:59:59.000Z\t967\t1\t5\t7\thorizontal,speed",
  );
  expect(screen.getByRole("link", { name: "Older practice" })).toHaveAttribute(
    "href",
    path + "?practice=1&cursor=next%2B%2F%3D",
  );
  query.mockRejectedValueOnce(new Error("Private details"));
  view.rerender(await responses({ practice: "1", cursor: "next+/=" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Could not open");
  expect(screen.queryByText("Export")).toBeNull();
  expect(screen.queryByText("Private details")).toBeNull();
});
