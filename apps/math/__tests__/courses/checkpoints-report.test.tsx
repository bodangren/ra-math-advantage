import { expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { expectReportDownload } from "@/__tests__/fixtures/exports/expectReportDownload";
import { CheckpointHistory } from "@/app/teacher/[course]/checkpoints/CheckpointHistory";
import firstCourse from "@/curriculum/im1/lesson-practice.json";
import secondCourse from "@/curriculum/im2/checkpoint-review.json";
import { links } from "@/curriculum/prerequisite-practice.json";
import Assessments from "@/app/teacher/[course]/assessments/page";
import Checkpoints from "@/app/teacher/[course]/checkpoints/page";
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "owner" }),
}));
const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/catalog", async () => {
  const { COURSES } = await import("@/lib/courses/registry");
  return { availableCourses: COURSES, enrolledCourses: async () => COURSES };
});
vi.mock("@/lib/convex/server", () => ({
  internal: { integrated: { teacherCheckpoints: "report" } },
  fetchInternalQuery: query,
}));
it("shows lesson context separately from checkpoint scores and keeps the class selected", async () => {
  query.mockResolvedValue({
    classes: [{ id: "A", name: "Geometry" }],
    rows: [
      {
        studentId: "s",
        displayName: "Pat",
        username: "p",
        results: ["recovered", "open"],
        independent: [{ first: 2, latest: 4, maxScore: 4 }, null],
      },
    ],
    lessons: [
      {
        id: "L",
        title: "Geometry",
        number: 1,
        standards: [],
        practice: "MP3. Explain a conclusion.",
      },
      { id: "M", title: "Equations", number: 2, standards: ["HSA-REI.B.3"] },
    ],
  });
  render(
    await Checkpoints({
      params: Promise.resolve({ course: "im1" }),
      searchParams: Promise.resolve({ unit: "10", classId: "A" }),
    }),
  );
  expect(query).toHaveBeenCalledWith(
    "report",
    expect.objectContaining({ courseKey: "im1", unitNumber: 10, userId: "owner", classId: "A" }),
  );
  expect(screen.getByText(/MP3. Explain/)).toBeVisible();
  expect(screen.getByText(/HSA-REI.B.3/)).toBeVisible();
  expect(screen.getByRole("cell", { name: /^Correct after review/ })).toHaveTextContent(
    "Independent work · First try Partly correct · Latest try Correct",
  );
  expect(screen.getByRole("cell", { name: /^Needs review/ })).toHaveTextContent(
    "Independent work · No answers",
  );
  expect(screen.getByRole("link", { name: "14" })).toHaveAttribute(
    "href",
    "/teacher/im1/checkpoints?unit=14&classId=A",
  );
});

it.each([
  ["im1", "HSA-APR.A.1", "2.3", "Independent work"],
  ["im2", "HSA-REI.B.3", "12.4", "Initial test"],
])(
  "opens the %s teacher review only for exact standards in that course",
  async (course, other, lesson, source) => {
    const standards = ["HSA-CED.A.1", "A-CED.A.2", other, "HSF-IF.C.7", "8.G.B.8", "constructor"];
    query.mockResolvedValue({
      classes: [],
      rows: [{ studentId: "s", displayName: "Pat", username: "p", results: ["first"] }],
      lessons: [{ id: "L", title: "Models", number: 1, standards }],
    });
    const params = Promise.resolve({ course });
    const report = render(await Checkpoints({ params, searchParams: Promise.resolve({}) }));
    const header = screen.getByRole("columnheader", { name: /Models/ });
    expect(header).toHaveTextContent(standards.join(", "));
    expect(within(header).getAllByRole("link")).toHaveLength(2);
    const route = "/teacher/" + course + "/assessments?standard=";
    const link = within(header).getByRole("link", { name: "HSA-CED.A.1" });
    expect(link).toHaveAttribute("href", route + "A-CED.A.1&form=review&view=key");
    expect(within(header).getByRole("link", { name: "A-CED.A.2" })).toHaveAttribute(
      "href",
      route + "A-CED.A.2&form=review&view=key",
    );
    expect(screen.getByText(/Standard mastery requires separate evidence/)).toBeVisible();
    expect(screen.queryByText("Solution and checks")).toBeNull();
    const url = new URL(link.getAttribute("href")!, "https://example.org");
    report.unmount();
    render(
      await Assessments({
        params,
        searchParams: Promise.resolve(Object.fromEntries(url.searchParams)),
      }),
    );
    expect(screen.getByRole("heading", { name: "A-CED.A.1 · Lesson " + lesson })).toBeVisible();
    expect(screen.getByRole("heading", { name: source })).toBeVisible();
    expect(screen.getByText(/Teacher review · Keep private/)).toBeVisible();
  },
);

const student = { studentId: "private-id", displayName: "Pat Lee", username: "private-alias" };
const filter = { unit: "7", classId: "A", q: "Pat Lee" };
const report = (course: string, studentId?: string) =>
  Checkpoints({
    params: Promise.resolve({ course }),
    searchParams: Promise.resolve({ ...filter, studentId }),
  });
const at = Date.parse("2026-03-05T10:00:00.000Z");
const first = { at, result: "correct", step: [], retry: [] };
function records(history?: unknown[]) {
  return {
    classes: [{ id: "A", name: "Geometry" }],
    rows: [{ ...student, results: ["recovered", "open"], history }],
    lessons: [
      { id: "one", title: "Expressions", number: 6, standards: ["HSA-CED.A.1"] },
      { id: "two", title: "Quadratics", number: 7, standards: [] },
    ],
  };
}

it("requests course history only for a selected learner and preserves the roster and module", async () => {
  query.mockResolvedValue(records());
  const view = render(await report("im2"));
  expect(query.mock.lastCall?.[1]).not.toHaveProperty("studentId");
  const link = screen.getByRole("link", { name: /Pat Lee/ });
  const url = new URL(link.getAttribute("href")!, "https://example.org");
  expect(url.pathname).toBe("/teacher/im2/checkpoints");
  expect(Object.fromEntries(url.searchParams)).toEqual({ ...filter, studentId: student.studentId });
  query.mockResolvedValue(records([[first], []]));
  view.rerender(await report("im2", student.studentId));
  expect(query).toHaveBeenLastCalledWith(
    "report",
    expect.objectContaining({
      studentId: student.studentId,
      courseKey: "im2",
      unitNumber: 7,
      classId: "A",
      q: "Pat Lee",
    }),
  );
  expect(screen.getByRole("link", { name: "Back to checkpoint results" })).toHaveAttribute(
    "href",
    "/teacher/im2/checkpoints?unit=7&classId=A&q=Pat+Lee",
  );
  const next = new URL(screen.getByRole("link", { name: "8" }).getAttribute("href")!, url);
  expect(Object.fromEntries(next.searchParams)).toEqual({
    ...filter,
    unit: "8",
    studentId: student.studentId,
  });
  expect(screen.getByText(/course-wide/i)).toBeVisible();
  expect(screen.getByText(/Checkpoint 1 · Correct on first try/)).toBeVisible();
  expect(screen.getByText(/No attempts/)).toBeVisible();
});

it.each(["im1", "im2"])(
  "exports only dated %s checkpoints and follow-ups grouped by lesson",
  async (course) => {
    const one = course === "im1";
    const answer = (seconds: number, correct: boolean) => ({ at: at + seconds * 1000, correct });
    query.mockResolvedValue(
      records([
        [
          {
            at,
            result: one ? "specific" : "product",
            step: [answer(1, false), answer(2, true)],
            retry: [answer(3, false), answer(4, false)],
          },
          { ...first, at: at + 5000 },
        ],
        [
          {
            ...first,
            at: at + 6000,
            result: "general",
            step: [answer(7, true)],
            retry: [answer(8, true)],
          },
          { ...first, at: at + 9000, result: "specific", step: [answer(10, false)] },
        ],
      ]),
    );
    const { container } = render(await report(course, student.studentId));
    expect(screen.getByText(/Checkpoint 2 · Correct after review/)).toBeVisible();
    expect(screen.queryByText(/Checkpoint 2 · Correct on first try/)).toBeNull();
    const iso = (seconds: number) => new Date(at + seconds * 1000).toISOString();
    const key = course.toUpperCase();
    const rows = [
      [
        key,
        iso(0),
        "module-7-lesson-6",
        1,
        ...(one ? ["specific"] : [0, "product"]),
        "assisted",
        "solution",
        iso(1) + "," + iso(2),
        iso(3) + "," + iso(4),
      ],
      [key, iso(5), "module-7-lesson-6", 2, ...(one ? ["correct", "none", "none"] : [1])],
      [
        key,
        iso(6),
        "module-7-lesson-7",
        1,
        ...(one ? [] : [0]),
        "general",
        "correct",
        "correct",
        iso(7),
        iso(8),
      ],
      [
        key,
        iso(9),
        "module-7-lesson-7",
        2,
        ...(one ? [] : [0]),
        "specific",
        "hint",
        "none",
        iso(10),
        "-",
      ],
    ].map((row) => row.join("\t"));
    const exported = screen.getByLabelText(one ? "IM1 practice rows" : "IM2 checkpoint rows");
    expect(exported).toHaveValue(rows.join("\n"));
    expectReportDownload(exported, one ? "Review IM1 practice" : "Review IM2 checkpoints");
    expect(Array.from(container.querySelectorAll("time"), (t) => t.dateTime)).toEqual(
      Array.from({ length: 11 }, (_, i) => iso(i)),
    );
  },
);

it("keeps incomplete histories out of the export and distinguishes unanswered lessons", async () => {
  query.mockResolvedValue(records([[first], null]));
  const view = render(await report("im1", student.studentId));
  expect(screen.getByRole("alert")).toHaveTextContent(/incomplete/i);
  expect(view.container.querySelector("textarea")).toBeNull();
  query.mockResolvedValue(records([[], []]));
  view.rerender(await report("im1", student.studentId));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(view.container.querySelector("textarea")).toBeNull();
  query.mockResolvedValue(records([[first], []]));
  view.rerender(await report("im1", "different"));
  expect(view.container.querySelector("textarea")).toBeNull();
});

it.each(["im1", "im2"] as const)(
  "shows only the selected %s review and its exact teacher key",
  (course) => {
    const guides =
      course === "im1"
        ? Object.entries(firstCourse).map(([slug, lesson]) => [slug, lesson.review] as const)
        : Object.entries(secondCourse);
    let reviews = 0;
    let keys = 0;
    for (const [slug, guide] of guides) {
      const [, unit, , n] = slug.split("-");
      const branches = Object.entries(guide).flatMap(([kind, item]) =>
        typeof item === "object" && "wrong" in item ? [{ kind, focus: item, step: item }] : [],
      );
      const cases = [{ kind: "general", focus: guide, step: guide.step }, ...branches];
      const lessons = cases.map(({ kind }) => ({
        number: Number(n),
        title: slug,
        id: kind,
        standards: [],
      }));
      const view = render(
        <CheckpointHistory
          course={course}
          unit={Number(unit)}
          lessons={lessons}
          student={{
            ...student,
            results: cases.map(() => "open"),
            history: cases.map(({ kind }) => [{ ...first, result: kind }]),
          }}
        />,
      );
      const details = Array.from(view.container.querySelectorAll("details")).filter((el) =>
        el.querySelector("summary")?.textContent?.startsWith("Step to check"),
      );
      expect(details, slug).toHaveLength(cases.length);
      cases.forEach(({ focus, step }, i) => {
        const detail = details[i];
        expect(detail.querySelector("summary")).toHaveTextContent("Step to check · " + focus.title);
        expect(detail).toHaveTextContent(focus.teacher);
        expect(detail).toHaveTextContent("source" in focus ? focus.source : "This lesson");
        expect(detail).toHaveTextContent(step.prompt);
        expect(detail).toHaveTextContent(step.explanation);
        expect(detail).toHaveTextContent(guide.retry.prompt);
        expect(detail).toHaveTextContent(guide.retry.explanation);
        const key = detail.querySelector("a");
        if ("practicePair" in step) {
          const pair = step.practicePair;
          const task = links.find((row) => row.from + "-" + row.to === pair);
          expect(task?.target).toBe(course.toUpperCase() + "." + unit + "." + n);
          expect(key).toHaveAttribute(
            "href",
            "/teacher/" +
              course +
              "/assessments?prerequisites=" +
              slug +
              "#prerequisite-" +
              pair +
              "-check",
          );
          expect(key).toHaveTextContent(task!.title);
          keys++;
        } else expect(key).toBeNull();
        reviews++;
      });
      view.unmount();
    }
    expect([reviews, keys]).toEqual(course === "im1" ? [186, 23] : [200, 9]);
  },
);

it("shows only the open step, leaves the export unchanged and clears guidance on correction", async () => {
  const guide = secondCourse["module-7-lesson-7"];
  const missed = { ...first, result: "specific" };
  const general = { ...first, result: "general", at: at + 3000 };
  query.mockResolvedValue(records([[], [missed, general]]));
  const view = render(await report("im2", student.studentId));
  expect(screen.getAllByText(/^Step to check/)).toHaveLength(1);
  expect(screen.getByText(guide.teacher)).toBeInTheDocument();
  expect(screen.queryByText(guide.specific.teacher)).toBeNull();
  const exported = view.container.querySelector("textarea")!.value;
  expect(exported).toContain("specific");
  expect(exported).toContain("general");
  expect(exported).not.toContain(guide.teacher);
  query.mockResolvedValue(
    records([
      [{ ...first, result: "unrecognized" }],
      [missed, general, { ...first, at: at + 6000 }],
    ]),
  );
  view.rerender(await report("im2", student.studentId));
  expect(screen.queryByText(/^Step to check/)).toBeNull();
  expect(screen.getByText(/Checkpoint 3 · Correct after review/)).toBeVisible();
});
