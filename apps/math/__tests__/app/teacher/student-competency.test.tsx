import { fireEvent, render, screen, within } from "@testing-library/react";
import im1Reviews from "../../../curriculum/im1/standard-review.json";
import im2Reviews from "../../../curriculum/im2/standard-review.json";
import checks from "../../../curriculum/im3/standard-checks.json";
import credit from "../../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { beforeEach, expect, it, vi } from "vitest";
import TeacherStudentCompetencyPage from "@/app/teacher/[course]/students/[studentId]/competency/page";
import TeacherCompetencyPage from "@/app/teacher/[course]/competency/page";
import { availableCourses, enrolledCourses } from "@/lib/courses/catalog";

const query = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error("redirect:" + path);
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "teacher" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: {
    teacher: {
      getTeacherStudentCompetencyDetail: "detail",
      getTeacherCompetencyHeatmapData: "heatmap",
    },
  },
}));

function page(cursor: string | string[]) {
  return TeacherStudentCompetencyPage({
    params: Promise.resolve({ course: "im3", studentId: "learner" }),
    searchParams: Promise.resolve({ cursor }),
  });
}
beforeEach(() => {
  query.mockReset().mockResolvedValue({ history: [], competencies: [] });
  vi.mocked(enrolledCourses).mockResolvedValue([...availableCourses]);
});
const student = { userId: "teacher", studentId: "learner" };
const request = { ...student, courseKey: "im3", now: expect.any(Number) };

it("returns to the filtered roster when a requested report is unavailable", async () => {
  const searchParams = Promise.resolve({ classId: "a", q: "Lee" });
  query.mockResolvedValue(null);
  await expect(
    TeacherCompetencyPage({ params: Promise.resolve({ course: "im3" }), searchParams }),
  ).rejects.toThrow("redirect:/teacher/dashboard?classId=a&q=Lee");
  await expect(
    TeacherStudentCompetencyPage({
      params: Promise.resolve({ course: "im3", studentId: "other" }),
      searchParams,
    }),
  ).rejects.toThrow("redirect:/teacher/im3/competency?classId=a&q=Lee");
  await expect(
    TeacherCompetencyPage({ params: Promise.resolve({ course: "im3" }) }),
  ).rejects.toThrow("redirect:/teacher/dashboard");
  expect(query).toHaveBeenLastCalledWith("heatmap", {
    courseKey: "im3",
    userId: "teacher",
    now: expect.any(Number),
  });
});
it("reads a class of 40 once per student with bounded concurrency and one report time", async () => {
  const rows = Array.from({ length: 40 }, (_, i) => ({
    studentId: "id" + i,
    username: "Student " + i,
    competencies: [],
  }));
  let active = 0,
    peak = 0;
  const seen: string[] = [];
  const times = new Set<number>();
  query.mockImplementation(async (ref, args) => {
    if (ref === "heatmap") {
      times.add(args.now);
      return { rows, standards: [], classes: [] };
    }
    seen.push(args.studentId);
    times.add(args.now);
    peak = Math.max(peak, ++active);
    await Promise.resolve();
    active--;
    const objectives = [
      {
        name: "Find a midpoint",
        lessons: ["4.3"],
        state: "not enough evidence",
        results: 1,
        needed: 12,
      },
    ];
    if (ref === "mastery:getObjectives") return objectives;
    return { objectives, today: 1, lastAt: null, reviews: 0, help: [], usedUp: [] };
  });
  const page = await TeacherCompetencyPage({ params: Promise.resolve({ course: "im3" }) });
  expect(seen).toEqual(rows.map((r) => r.studentId));
  expect(peak).toBeLessThanOrEqual(4);
  expect(times.size).toBe(1);
  render(page);
  expect(screen.getByText("Find a midpoint")).toBeInTheDocument();
  expect(screen.getAllByText("Student 39").length).toBeGreaterThan(0);
});

it("filters the teacher's roster and preserves the class and name on the empty score page", async () => {
  query.mockResolvedValueOnce({ rows: [], standards: [], classes: [{ id: "g", name: "Group A" }] });
  render(
    await TeacherCompetencyPage({
      params: Promise.resolve({ course: "im3" }),
      searchParams: Promise.resolve({ classId: "g", q: " Lee Smith " }),
    }),
  );
  expect(query).toHaveBeenCalledWith("heatmap", {
    courseKey: "im3",
    userId: "teacher",
    now: expect.any(Number),
    classId: "g",
    q: "Lee Smith",
  });
  expect(screen.getByRole("heading", { level: 1, name: "Class mastery" })).toBeVisible();
  fireEvent.click(screen.getByText("Standards and MAP Growth"));
  const guidance = screen.getByText(/current skill evidence in Students/);
  expect(guidance).toBeVisible();
  expect(guidance).toHaveTextContent(/latest file for current Integrated Math 3 exports/);
  expect(guidance).toHaveTextContent(/each standard before you record a decision/);
  expect(screen.getByRole("link", { name: /Download the standards/ })).toHaveAttribute(
    "href",
    "/api/teacher/curriculum-review",
  );
  expect(screen.getByRole("search")).toHaveAttribute("action", "/teacher/im3/competency");
  expect(screen.getByRole("combobox", { name: "Class" })).toHaveDisplayValue("Group A");
  expect(screen.getByRole("searchbox")).toHaveValue("Lee Smith");
  expect(screen.getByRole("link", { name: "Teacher dashboard" })).toHaveAttribute(
    "href",
    "/teacher/dashboard?classId=g&q=Lee+Smith",
  );
});

it.each(["im1", "im2", "precalc"])(
  "keeps %s when a teacher leaves an unfiltered class or student report",
  async (course) => {
    const params = Promise.resolve({ course, studentId: "learner" });
    const searchParams = Promise.resolve({ course: "im3", q: "Lee" });
    query.mockResolvedValueOnce({ rows: [], standards: [] });
    const roster = render(await TeacherCompetencyPage({ params, searchParams }));
    const suffix = "?q=Lee&course=" + course;
    expect(screen.getByRole("link", { name: "Teacher dashboard" })).toHaveAttribute(
      "href",
      "/teacher/dashboard" + suffix,
    );
    roster.unmount();
    query.mockResolvedValueOnce({ ...student, username: "lee", competencies: [] });
    render(await TeacherStudentCompetencyPage({ params, searchParams }));
    expect(screen.getByRole("link", { name: "Objectives" })).toHaveAttribute(
      "href",
      "/teacher/students?id=learner&q=Lee&course=" + course + "#objectives",
    );
    expect(screen.getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
      "href",
      "/teacher/gradebook" + suffix,
    );
    const checks = screen.queryByRole("link", { name: "All Common Core checks" });
    if (course === "precalc") expect(checks).toBeNull();
    else expect(checks).toHaveAttribute("href", "/teacher/" + course + "/assessments#standards");
    query.mockResolvedValueOnce(null);
    await expect(TeacherCompetencyPage({ params, searchParams })).rejects.toThrow(
      "redirect:/teacher/dashboard" + suffix,
    );
  },
);

it("preserves the authorized scope through a cursor retry and both history links", async () => {
  query.mockRejectedValueOnce(new Error("InvalidCursor")).mockResolvedValueOnce({
    ...student,
    displayName: "Lee Smith",
    username: "lee",
    history: [],
    competencies: [],
    nextCursor: "new+page/",
  });
  render(
    await TeacherStudentCompetencyPage({
      params: Promise.resolve({ course: "im3", studentId: "learner" }),
      searchParams: Promise.resolve({ classId: "g", q: " Lee Smith ", cursor: "old" }),
    }),
  );
  expect(query).toHaveBeenNthCalledWith(1, "detail", { ...request, classId: "g", cursor: "old" });
  expect(query).toHaveBeenNthCalledWith(2, "detail", {
    ...student,
    courseKey: "im3",
    classId: "g",
    now: query.mock.calls[0][1].now,
  });
  expect(screen.getByRole("heading", { level: 1, name: "Lee Smith" })).toBeVisible();
  expect(screen.getByText("@lee")).toBeVisible();
  expect(screen.getByRole("link", { name: "Objectives" })).toHaveAttribute(
    "href",
    "/teacher/students?id=learner&classId=g&q=Lee+Smith#objectives",
  );
  const path = "/teacher/im3/students/learner/competency";
  for (const [name, href] of [
    ["Class mastery", "/teacher/im3/competency?"],
    ["Lesson progress", "/teacher/gradebook?"],
    ["Older work", path + "?cursor=new%2Bpage%2F&"],
    ["Most recent work", path + "?"],
  ]) {
    expect(screen.getByRole("link", { name })).toHaveAttribute(
      "href",
      href + "classId=g&q=Lee+Smith",
    );
  }
});
it("keeps a correction and its first attempt under the same standard across history pages", async () => {
  const first = {
    lesson: "1.5",
    example: 8,
    skill: "Nonreal roots",
    attempt: 1,
    score: 5,
    maxScore: 7,
    at: Date.UTC(2026, 11, 1),
    standards: credit.standards[credit.assigned["1.5-8"] as keyof typeof credit.standards],
  };
  const correction = { ...first, attempt: 2, score: 7, at: Date.UTC(2026, 11, 2) };
  const detail = { ...student, username: "lee", competencies: [] };
  query
    .mockResolvedValueOnce({ ...detail, history: [correction], nextCursor: "next+/" })
    .mockResolvedValueOnce({
      ...detail,
      history: [{ ...first, example: 1, standards: [first.standards[1]] }],
      nextCursor: "last",
    })
    .mockResolvedValueOnce({ ...detail, history: [first] })
    .mockResolvedValueOnce({ ...detail, history: [correction], nextCursor: "next+/" });
  const show = (search: Record<string, string>) =>
    TeacherStudentCompetencyPage({
      params: Promise.resolve({ course: "im3", studentId: "learner" }),
      searchParams: Promise.resolve(search),
    });
  const roster = { classId: "g", q: "Lee Smith" };
  const { rerender } = render(await show(roster));
  const strand = "Number and Quantity";
  const standard = "N-CN.C.7";
  fireEvent.change(screen.getByLabelText("Strand on this page"), { target: { value: strand } });
  fireEvent.change(screen.getByLabelText("Common Core standard"), { target: { value: standard } });
  const open = async (name: string, cursor?: string) => {
    const link = screen.getByRole<HTMLAnchorElement>("link", { name });
    expect(link.pathname).toBe("/teacher/im3/students/learner/competency");
    const search = Object.fromEntries(new URLSearchParams(link.search));
    expect(search).toEqual({ ...roster, strand, standard, ...(cursor && { cursor }) });
    rerender(await show(search));
    expect(screen.getByLabelText("Strand on this page")).toHaveValue(strand);
    expect(screen.getByLabelText("Common Core standard")).toHaveValue(standard);
  };
  const rows = () => screen.getByLabelText<HTMLTextAreaElement>("Common Core evidence text").value;
  const latest = "2026-12-02T00:00:00.000Z\t1.5\t8\t2\t7\t7\tN-CN.C.7\tdirect\t0";
  expect(rows()).toBe(latest);
  await open("Older work", "next+/");
  expect(query).toHaveBeenLastCalledWith("detail", { ...request, classId: "g", cursor: "next+/" });
  expect(screen.getByText("No linked Independent work on this page.")).toBeVisible();
  expect(screen.queryByText("Export")).toBeNull();
  await open("Older work", "last");
  expect(rows()).toBe("2026-12-01T00:00:00.000Z\t1.5\t8\t1\t5\t7\tN-CN.C.7\tdirect\t0");
  await open("Most recent work");
  expect(rows()).toBe(latest);
});

it.each([
  { strand: "Bogus", standard: "constructor" },
  { strand: ["Algebra", "Geometry"], standard: ["A-APR.A.1", "N-CN.C.7"] },
])("discards unknown or repeated history filters", async (search) => {
  query.mockResolvedValue({ ...student, history: [], competencies: [], nextCursor: "next" });
  render(
    await TeacherStudentCompetencyPage({
      params: Promise.resolve({ course: "im3", studentId: "learner" }),
      searchParams: Promise.resolve(search),
    }),
  );
  expect(screen.getByRole("link", { name: "Older work" })).toHaveAttribute(
    "href",
    "/teacher/im3/students/learner/competency?cursor=next",
  );
});

it("uses the username when a student has no display name", async () => {
  query.mockResolvedValueOnce({
    ...student,
    username: "lee",
    displayName: null,
    history: [],
    competencies: [],
  });
  render(await page("next"));
  expect(screen.getByRole("heading", { level: 1, name: "lee" })).toBeVisible();
});
it("uses the authenticated teacher and an opaque cursor", async () => {
  await page("next+page=");
  expect(query).toHaveBeenCalledWith("detail", { ...request, cursor: "next+page=" });
});
it("discards ambiguous cursors", async () => {
  await page(["first", "second"]);
  expect(query).toHaveBeenCalledWith("detail", request);
});
it("recovers from a stale page and preserves other errors", async () => {
  query.mockRejectedValueOnce(new Error("InvalidCursor"));
  await page("old");
  expect(query).toHaveBeenCalledTimes(2);
  expect(query).toHaveBeenLastCalledWith("detail", request);
  query.mockRejectedValueOnce(new Error("unavailable"));
  await expect(page("old")).rejects.toThrow("unavailable");
});

it("offers all 41 standard checks without a prior score or any teacher answers", async () => {
  query.mockResolvedValue({
    ...student,
    displayName: "Learner",
    username: "learner",
    history: [],
    competencies: [],
  });
  render(await page("private+cursor"));
  expect(screen.getByText("No separate standard results yet.")).toBeVisible();
  expect(screen.getByRole("link", { name: "Most recent work" })).toBeVisible();
  fireEvent.click(screen.getByText("Check a standard"));
  const select = screen.getByLabelText("Common Core standard");
  expect(within(select).getAllByRole("option")).toHaveLength(42);
  for (const [code, item] of Object.entries(checks)) {
    fireEvent.change(select, { target: { value: code } });
    expect(screen.getByText(item.title)).toBeVisible();
    expect(screen.getByText(/Missing work does not show a weakness/)).toBeVisible();
    for (const [form, text] of [
      ["entry", "Direct entry"],
      ["return", "Return after help"],
      ["confirmation", "Independent confirmation"],
    ]) {
      const link = screen.getByRole("link", { name: text });
      expect(link).toHaveAttribute(
        "href",
        "/teacher/assessments?standard=" + code + "&form=" + form,
      );
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link).toHaveAttribute("target", "_blank");
    }
    expect(document.body.innerHTML).not.toContain(item.entry.solution);
    expect(screen.queryByLabelText("Common Core evidence text")).toBeNull();
  }
});

it("exports the current IM3 skill with its missed checks and keeps unlinked exercises out", async () => {
  const entry = {
    lesson: "6.3",
    example: 5,
    attempt: 1,
    at: Date.UTC(2026, 11, 18),
    score: 5,
    maxScore: 5,
    skill: "Evaluate logarithms with the Change of Base Formula",
    standards: [{ code: "F-BF.B.5", scope: "component", plus: true }],
  };
  query.mockResolvedValueOnce({
    ...student,
    username: "learner",
    competencies: [],
    history: [
      { ...entry, changedSkill: true },
      {
        ...entry,
        changedSkill: true,
        example: 9,
        score: 4,
        writtenReview: {
          partId: "independent-26-change-base",
          step: "Change of base",
          check: { prompt: "Which quotient equals log₇ 3?", answer: "log₁₀ 3 / log₁₀ 7" },
        },
      },
      { ...entry, lesson: "6.3", example: 2, skill: "Solve logarithmic equations" },
      { ...entry, lesson: "7.4", example: 2, skill: "Independent practice", standards: [] },
    ],
  });
  render(await page("first"));
  expect(screen.getAllByText(entry.skill)).toHaveLength(2);
  expect(screen.getByText(/No current standard link/)).toBeVisible();
  const exported = screen.getByLabelText<HTMLTextAreaElement>("Common Core evidence text").value;
  const rows = exported.split("\n").map((row) => row.split("\t"));
  expect(rows).toHaveLength(3);
  expect(rows[0].slice(1)).toEqual([
    "6.3",
    "5",
    "1",
    "5",
    "5",
    "F-BF.B.5",
    "component",
    "1",
    "",
    entry.skill,
  ]);
  expect(rows[1].slice(1)).toEqual([
    "6.3",
    "9",
    "1",
    "4",
    "5",
    "F-BF.B.5",
    "component",
    "1",
    "independent-26-change-base",
    entry.skill,
  ]);
  expect(rows[2]).toHaveLength(9);
});

it("offers exact matches for linked assignment standards and preserves out-of-course evidence", async () => {
  const links = [
    ...new Map(
      Object.values(credit.standards)
        .flat()
        .map((link) => [link.code, link]),
    ).values(),
  ];
  query.mockResolvedValue({
    ...student,
    displayName: "Learner",
    username: "learner",
    competencies: [],
    history: [
      {
        lesson: "2.4",
        example: 2,
        attempt: 1,
        at: Date.UTC(2026, 11, 18),
        score: 7,
        maxScore: 8,
        skill: "Divide",
        standards: links,
      },
    ],
  });
  render(await page("first"));
  const select = screen.getByLabelText("Common Core standard");
  expect(links).toHaveLength(74);
  let matched = 0;
  let earlier = 0;
  for (const { code } of links) {
    fireEvent.change(select, { target: { value: code } });
    const entry = screen.queryByRole("link", { name: "Direct entry" });
    const reviews = screen.queryAllByRole("link", { name: /Earlier check/ });
    if (Object.hasOwn(checks, code)) {
      matched++;
      expect(reviews).toHaveLength(0);
      expect(entry).toHaveAttribute(
        "href",
        "/teacher/assessments?standard=" + code + "&form=entry",
      );
    } else {
      expect(entry).toBeNull();
      expect(screen.getByText(/No IM3 standard check for this code/)).toBeVisible();
      const expected = [
        ...(Object.hasOwn(im1Reviews, code) ? ["im1"] : []),
        ...(Object.hasOwn(im2Reviews, code) ? ["im2"] : []),
      ];
      expect(
        reviews.map((link) => link.getAttribute("href")),
        code,
      ).toEqual(
        expected.map(
          (course) => `/teacher/${course}/assessments?standard=${code}&form=review&view=key`,
        ),
      );
      if (reviews.length) earlier++;
    }
    const rows = screen
      .getByLabelText<HTMLTextAreaElement>("Common Core evidence text")
      .value.split("\n");
    expect(rows.map((row) => row.split("\t")[6])).toEqual([code]);
  }
  expect(matched).toBe(31);
  expect(earlier).toBe(26);
});

it.each(["im1", "im2", "neither"])(
  "offers only authorized earlier teacher checks for F-IF.C.7a with access to %s",
  async (allowed) => {
    vi.mocked(enrolledCourses).mockResolvedValue(
      availableCourses.filter(({ courseKey }) => courseKey === "im3" || courseKey === allowed),
    );
    query.mockResolvedValue({
      ...student,
      username: "lee",
      competencies: [],
      history: [],
      nextCursor: "next",
    });
    render(
      await TeacherStudentCompetencyPage({
        params: Promise.resolve({ course: "im3", studentId: "learner" }),
        searchParams: Promise.resolve({ standard: "F-IF.C.7a", cursor: "older" }),
      }),
    );
    fireEvent.click(screen.getByText("Check a standard"));
    const reviews = screen.queryAllByRole("link", { name: /Earlier check/ });
    expect(reviews).toHaveLength(allowed === "neither" ? 0 : 1);
    if (allowed !== "neither") {
      expect(reviews[0]).toHaveAttribute(
        "href",
        `/teacher/${allowed}/assessments?standard=F-IF.C.7a&form=review&view=key`,
      );
    }
    expect(screen.queryByText("Export")).toBeNull();
  },
);

it.each([
  ["im1", "A-REI.B.3", "A-REI.C.7"],
  ["im2", "A-REI.C.7", "A-REI.B.3"],
])(
  "links scored and unscored standards only to the %s teacher review",
  async (course, own, other) => {
    query.mockResolvedValueOnce({
      ...student,
      username: "lee",
      competencies: [
        { standardId: "shared", standardCode: "HSF-IF.B.4", masteryLevel: 70 },
        { standardId: "own", standardCode: own, masteryLevel: null },
        { standardId: "other", standardCode: other, masteryLevel: null },
        { standardId: "unknown", standardCode: "constructor", masteryLevel: null },
      ],
    });
    render(
      await TeacherStudentCompetencyPage({
        params: Promise.resolve({ course, studentId: "learner" }),
        searchParams: Promise.resolve({ classId: "g", standard: other }),
      }),
    );
    expect(query).toHaveBeenCalledWith("detail", { ...request, courseKey: course, classId: "g" });
    expect(screen.queryByText("Partly correct")).toBeNull();
    fireEvent.click(screen.getByText(/Standards without results/));
    expect(screen.getAllByRole("link", { name: /Check standard/ })).toHaveLength(2);
    for (const code of ["F-IF.B.4", own]) {
      const link = screen.getByRole("link", { name: "Check standard " + code + " in a new tab" });
      expect(link).toHaveAttribute(
        "href",
        `/teacher/${course}/assessments?standard=${code}&form=review&view=key`,
      );
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(screen.queryByText("Check a standard")).toBeNull();
    expect(screen.queryByText("Independent practice by strand")).toBeNull();
  },
);

it("keeps Integrated Math checks out of AP student reports", async () => {
  query.mockResolvedValueOnce({
    ...student,
    username: "lee",
    competencies: [{ standardId: "shared", standardCode: "HSF-IF.B.4", masteryLevel: 70 }],
  });
  render(
    await TeacherStudentCompetencyPage({
      params: Promise.resolve({ course: "precalc", studentId: "learner" }),
    }),
  );
  expect(screen.queryByText("Partly correct")).toBeNull();
  expect(screen.queryByRole("link", { name: /Check standard/ })).toBeNull();
});

vi.mock("@/lib/courses/catalog", async () => {
  const { COURSES } = await import("@/lib/courses/registry");
  return { availableCourses: COURSES, enrolledCourses: vi.fn() };
});
