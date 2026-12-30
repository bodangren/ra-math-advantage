import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StudentSkills from "@/app/student/skills/page";
import TeacherSkills from "@/app/teacher/skills/page";

const mocks = vi.hoisted(() => ({
  student: vi.fn(),
  teacher: vi.fn(),
  roster: vi.fn(),
  fetch: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: mocks.student,
  requireTeacherSessionClaims: mocks.teacher,
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.roster,
  internal: {
    student: { getDashboardData: "dashboard" },
    teacher: { getTeacherReportContext: "roster" },
  },
}));

const skill = {
  nodeId: "math.bm2.skill.1.3",
  lesson: 3,
  lessonSlug: "unit-1-lesson-3",
  title: "Record both effects",
  status: "practicing",
  taughtAt: Date.UTC(2026, 8, 8, 12),
  gaps: [],
  criteria: [{ description: "Check the ending balance.", points: 1, maxPoints: 2, missing: false }],
  dueAt: null,
  retention: 0.78,
  history: [{ at: 1, correct: false }],
  question: { ordinal: 3, prompt: "Which amount changes?", choices: ["Cash", "Equipment"] },
};
const response = (body: unknown, ok = true) => ({ ok, json: async () => body });
const individualTeacher = (studentId = "a") =>
  TeacherSkills({ searchParams: Promise.resolve({ studentId }) });
const progress = { enabled: true, skills: [skill] };
const missedCheck = { prompt: skill.question.prompt, selectedAnswer: "Cash" };
const remediation = "Equipment increases.";

describe("Business Math skill progress", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal("fetch", mocks.fetch);
    mocks.teacher.mockResolvedValue({ sub: "teacher" });
    mocks.student.mockResolvedValue({ sub: "learner" });
    mocks.roster.mockImplementation((query) =>
      query === "dashboard"
        ? []
        : {
            students: [
              { id: "a", displayName: "Ada", username: "ada" },
              { id: "b", username: "lee" },
            ],
          },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [3, "unit-3-lesson-2", "3"],
    [9, "capstone-week-3", "6"],
    [9, "capstone-investor-ready-plan", "3"],
  ] as const)(
    "uses the current lesson %s (%s) for individual practice",
    async (unitNumber, slug, expected) => {
      const lesson = { completedPhases: 1, totalPhases: 5, progressPercentage: 20 };
      mocks.roster.mockResolvedValueOnce([
        {
          unitNumber: 1,
          lessons: [{ ...lesson, unitNumber: 1, slug: "unit-1-lesson-1", lastProgressAt: 5 }],
        },
        { unitNumber, lessons: [{ ...lesson, unitNumber, slug, lastProgressAt: 10 }] },
      ]);
      mocks.fetch.mockResolvedValue(response(progress));
      render(await StudentSkills());
      expect(mocks.roster).toHaveBeenCalledWith("dashboard", { userId: "learner" });
      expect(screen.getByRole("combobox", { name: "Unit" })).toHaveValue(expected);
      expect(mocks.fetch).toHaveBeenCalledWith("/api/skills?unit=" + expected, {
        cache: "no-store",
      });
      expect(await screen.findByText(/Memory estimate/)).toHaveTextContent("78%");
    },
  );

  it("opens the linked unit and focuses the individual practice skill after loading", async () => {
    const linked = { ...skill, nodeId: "math.bm2.skill.8.3", lessonSlug: "unit-8-lesson-3" };
    mocks.fetch.mockResolvedValue(response({ enabled: true, skills: [linked] }));
    const location = window.location.href;
    window.history.replaceState(null, "", "/student/skills?unit=8#" + linked.nodeId);
    try {
      render(await StudentSkills({ searchParams: Promise.resolve({ unit: "8" }) }));
      expect(await screen.findByText(skill.question.prompt)).toBeVisible();
      expect(screen.getByRole("combobox", { name: "Unit" })).toHaveValue("8");
      expect(mocks.roster).not.toHaveBeenCalled();
      expect(mocks.fetch).toHaveBeenCalledWith("/api/skills?unit=8", { cache: "no-store" });
      await waitFor(() => expect(document.getElementById(linked.nodeId)).toHaveFocus());
      expect(mocks.fetch).toHaveBeenCalledTimes(1);
    } finally {
      window.history.replaceState(null, "", location);
    }
  });

  it("focuses the linked class skill after loading without recording instruction", async () => {
    const linked = { ...skill, revise: [], unscored: [], pending: [] };
    mocks.fetch.mockResolvedValue(
      response({ enabled: true, studentIds: ["a", "b"], skills: [linked] }),
    );
    const location = window.location.href;
    window.history.replaceState(null, "", "/teacher/skills?unit=1#" + linked.nodeId);
    try {
      render(await TeacherSkills({ searchParams: Promise.resolve({ unit: "1" }) }));
      expect(screen.queryByRole("main")).toBeNull();
      const row = (await screen.findByText(skill.title)).closest("li")!;
      await waitFor(() => expect(row).toHaveFocus());
      expect(mocks.fetch).toHaveBeenCalledWith("/api/teacher/skills?unit=1", { cache: "no-store" });
      expect(mocks.fetch).toHaveBeenCalledTimes(1);
    } finally {
      window.history.replaceState(null, "", location);
    }
  });

  it.each([{ unit: "9" }, { unit: "3&studentId=b" }, { unit: ["2", "3"] }])(
    "keeps invalid skill links on the student's own first unit ($unit)",
    async (query) => {
      mocks.fetch.mockResolvedValue(response(progress));
      render(await StudentSkills({ searchParams: Promise.resolve(query) }));
      expect(await screen.findByText(skill.question.prompt)).toBeVisible();
      expect(mocks.fetch).toHaveBeenCalledWith("/api/skills?unit=1", { cache: "no-store" });
    },
  );

  it("links the latest missed independent check separately from a workbook revision", async () => {
    const summary = {
      nodeId: "math.bm2.skill.2.1",
      title: "Debit and credit",
      lesson: 1,
      revise: ["a"],
      pending: [],
      unscored: [],
    };
    mocks.fetch.mockResolvedValue(
      response({
        enabled: true,
        studentIds: ["a", "b"],
        skills: [
          { ...summary, missed: ["b"] },
          {
            ...summary,
            nodeId: "math.bm2.skill.2.2",
            lesson: 2,
            title: "Source documents",
            revise: [],
            missed: [],
          },
        ],
      }),
    );
    render(await TeacherSkills({ searchParams: Promise.resolve({ unit: "2" }) }));
    const missed = await screen.findByRole("list", { name: "Missed checks for lesson 2.1" });
    expect(screen.getByText(/most recent independent check/i)).toBeVisible();
    expect(within(missed).getByRole("link", { name: "lee" })).toHaveAttribute(
      "href",
      "/teacher/skills?studentId=b&unit=2#math.bm2.skill.2.1",
    );
    expect(within(missed).queryByText("Ada")).toBeNull();
    const revision = screen.getByRole("list", { name: "Revision for lesson 2.1" });
    expect(within(revision).getByText("Ada")).toBeVisible();
    expect(within(revision).queryByText("lee")).toBeNull();
    expect(screen.getByText("1 student needs revision")).toBeVisible();
    expect(screen.queryByRole("list", { name: "Missed checks for lesson 2.2" })).toBeNull();
  });

  it("opens the class first and links revision, pending work, standards and instruction separately", async () => {
    const user = userEvent.setup();
    const summary = {
      enabled: true,
      studentIds: ["a", "b"],
      skills: [
        {
          nodeId: "one",
          title: "Business events",
          lesson: 1,
          revise: ["a"],
          unscored: [],
          pending: [{ studentId: "b" }],
          teachingVersion: "v1",
        },
        {
          nodeId: "two",
          title: "Record both effects",
          lesson: 3,
          revise: [],
          unscored: ["b"],
          pending: [{ studentId: "a", pendingAttemptId: "att1" }],
        },
      ],
    };
    mocks.fetch
      .mockResolvedValueOnce(response(summary))
      .mockResolvedValueOnce(response({ recorded: 1 }))
      .mockResolvedValueOnce(response(summary))
      .mockResolvedValueOnce(
        response({
          enabled: false,
          skills: [{ ...skill, status: "pending", pendingAttemptId: "att1" }],
        }),
      );
    render(await TeacherSkills());
    expect(await screen.findByText("Business events")).toBeVisible();
    expect(screen.queryByRole("list", { name: /Missed checks for lesson/ })).toBeNull();
    expect(mocks.fetch).toHaveBeenCalledWith("/api/teacher/skills?unit=1", { cache: "no-store" });
    expect(screen.getByRole("combobox", { name: "Student" })).toHaveDisplayValue("All students");
    expect(screen.getByText("1 student needs revision")).toBeVisible();
    expect(screen.getByText("0 students marked for revision")).toBeVisible();
    expect(screen.getByRole("link", { name: "Ada" })).toHaveAttribute(
      "href",
      "/teacher/skills?studentId=a&unit=1#one",
    );
    expect(screen.getByRole("link", { name: "Review lee" })).toHaveAttribute(
      "href",
      "/teacher/units/1#review-b-1",
    );
    expect(screen.getByRole("link", { name: "Review Ada" })).toHaveAttribute(
      "href",
      "/teacher/workbooks?attempt=att1#review",
    );
    expect(
      screen.getByRole("list", { name: "Grades without criterion scores for lesson 1.3" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Check grade for lee" })).toHaveAttribute(
      "href",
      "/teacher/units/1#review-b-3",
    );
    expect(screen.queryByRole("link", { name: "Check grade for Ada" })).toBeNull();
    expect(screen.getByRole("link", { name: "Competency report" })).toHaveAttribute(
      "href",
      "/teacher/competency",
    );
    expect(screen.getByText(/capstone has no separate skills/i)).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Record instruction/ }));
    await user.click(screen.getByRole("checkbox", { name: "Ada" }));
    await user.click(screen.getByRole("button", { name: "Confirm instruction" }));
    expect(await screen.findByText("Recorded instruction for 1 student.")).toBeVisible();
    expect(mocks.fetch).toHaveBeenLastCalledWith("/api/teacher/skills?unit=1", {
      cache: "no-store",
    });
    await user.selectOptions(screen.getByRole("combobox", { name: "Student" }), "a");
    expect(await screen.findByRole("link", { name: "Review submission" })).toHaveAttribute(
      "href",
      "/teacher/workbooks?attempt=att1#review",
    );
    expect(screen.getByRole("link", { name: "Competency report" })).toHaveAttribute(
      "href",
      "/teacher/students/a/competency",
    );
    expect(screen.queryByText("Business events")).toBeNull();
  });

  it("links a total-only grade to the gradebook when practice is off", async () => {
    mocks.fetch.mockResolvedValue(
      response({
        enabled: false,
        skills: [
          {
            ...skill,
            status: "unscored",
            criteria: [],
            history: [],
            retention: null,
            question: undefined,
          },
        ],
      }),
    );
    render(await individualTeacher());
    expect(await screen.findByRole("link", { name: "Check grade in gradebook" })).toHaveAttribute(
      "href",
      "/teacher/units/1#review-a-3",
    );
    expect(screen.getByText(/Select Correct grade/)).toBeVisible();
    expect(screen.queryByRole("link", { name: "Review submission" })).toBeNull();
  });

  it("asks the student to check with the teacher about missing criterion scores", async () => {
    mocks.fetch.mockResolvedValue(
      response({
        enabled: true,
        skills: [
          {
            ...skill,
            status: "unscored",
            criteria: [],
            history: [],
            retention: null,
            question: undefined,
          },
        ],
      }),
    );
    render(await StudentSkills());
    expect(await screen.findByText(/Ask your teacher for criterion scores/)).toBeVisible();
    expect(screen.queryByText(/Submit a new attempt/)).toBeNull();
    expect(document.querySelector('a[href^="/teacher"]')).toBeNull();
  });

  it("withholds a changed roster and clears previous results on a unit change", async () => {
    mocks.fetch
      .mockResolvedValueOnce(
        response({
          enabled: false,
          studentIds: ["a", "b"],
          skills: [{ ...skill, revise: ["a"], pending: [], unscored: [] }],
        }),
      )
      .mockResolvedValueOnce(
        response({
          enabled: false,
          studentIds: ["b", "c"],
          skills: [{ ...skill, revise: ["c"], pending: [], unscored: [] }],
        }),
      );
    render(await TeacherSkills());
    expect(await screen.findByText("1 student needs revision")).toBeVisible();
    fireEvent.change(screen.getByRole("combobox", { name: "Unit" }), { target: { value: "8" } });
    expect(await screen.findByRole("alert")).toHaveTextContent(/class changed/i);
    expect(mocks.fetch).toHaveBeenLastCalledWith("/api/teacher/skills?unit=8", {
      cache: "no-store",
    });
    expect(screen.queryByText("Ada", { selector: "a" })).toBeNull();
  });

  it("opens the assigned student and unit from the gradebook", async () => {
    mocks.fetch.mockResolvedValue(response(progress));
    render(await TeacherSkills({ searchParams: Promise.resolve({ studentId: "b", unit: "5" }) }));
    await waitFor(() =>
      expect(mocks.fetch.mock.calls[0][0]).toBe("/api/skills?unit=5&studentId=b"),
    );
  });

  it("does not silently display another student for an expired assignment link", async () => {
    render(
      await TeacherSkills({ searchParams: Promise.resolve({ studentId: "moved", unit: "5" }) }),
    );
    expect(screen.getByText(/student is no longer assigned/i)).toBeVisible();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("focuses a unique prerequisite in the current student or teacher report without navigating", async () => {
    const user = userEvent.setup();
    const prior = {
      ...skill,
      nodeId: "math.bm2.skill.1.2",
      lesson: 2,
      title: "Classify accounts",
      question: undefined,
    };
    const ambiguous = { ...prior, nodeId: "first", title: "Identify transactions" };
    const missing = "Another unit";
    const current = {
      ...skill,
      question: undefined,
      gaps: [prior.title, ambiguous.title, missing],
    };
    mocks.fetch.mockResolvedValue(
      response({
        enabled: true,
        skills: [prior, ambiguous, { ...ambiguous, nodeId: "second" }, current],
      }),
    );
    const location = window.location.href;
    for (const page of [StudentSkills, individualTeacher]) {
      const view = render(await page());
      const button = await screen.findByRole("button", { name: prior.title });
      button.focus();
      await user.keyboard("{Enter}");
      expect(document.getElementById(prior.nodeId)).toHaveFocus();
      expect(window.location.href).toBe(location);
      expect(screen.getByText(missing)).toBeVisible();
      expect(screen.queryByRole("button", { name: missing })).toBeNull();
      expect(screen.queryByRole("button", { name: ambiguous.title })).toBeNull();
      view.unmount();
    }
    expect(mocks.fetch).toHaveBeenCalledTimes(2);
  });

  it("loads the authenticated student and shows evidence even when practice is off", async () => {
    mocks.fetch.mockResolvedValueOnce(
      response({
        enabled: false,
        skills: [
          {
            ...skill,
            status: "revise",
            gaps: ["Classify accounts"],
            criteria: [
              { description: "Check the ending balance.", points: 0, maxPoints: 2, missing: true },
            ],
          },
        ],
      }),
    );
    render(await StudentSkills());
    expect(mocks.student).toHaveBeenCalledWith("/student/skills");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Unit 1",
      "Unit 2",
      "Unit 3",
      "Unit 4",
      "Unit 5",
      "Unit 6",
      "Unit 7",
      "Unit 8",
    ]);
    expect(await screen.findByText(skill.title)).toBeInTheDocument();
    expect(mocks.fetch).toHaveBeenCalledWith(
      "/api/skills?unit=1",
      expect.objectContaining({ cache: "no-store" }),
    );
    expect(screen.getByText("Practice is not open. You can see lesson results.")).toBeVisible();
    expect(screen.getByText("Classify accounts")).toBeInTheDocument();
    expect(screen.getByText("Check the ending balance.")).toBeInTheDocument();
    expect(screen.getByText("Missing evidence")).toBeInTheDocument();
    expect(screen.getByText(/If you have an attempt left/i)).toHaveTextContent(
      /otherwise, ask your teacher/i,
    );
    expect(screen.getByRole("link", { name: "Open lesson 1.3" })).toHaveAttribute(
      "href",
      "/student/lesson/unit-1-lesson-3",
    );
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("shows instruction for each skill and withholds practice until instruction is recorded", async () => {
    mocks.fetch.mockResolvedValueOnce(
      response({
        enabled: true,
        skills: [
          { ...skill, teachingVersion: "v1" },
          {
            ...skill,
            nodeId: "another",
            lesson: 4,
            title: "Update a ledger",
            taughtAt: undefined,
            status: "awaiting_instruction",
          },
        ],
      }),
    );
    render(await StudentSkills());
    expect(await screen.findByText("Awaiting instruction")).toBeVisible();
    expect(
      screen.getByText("Your teacher must record instruction before you can practice."),
    ).toBeVisible();
    expect(screen.getByText(new Date(skill.taughtAt).toLocaleDateString())).toHaveAttribute(
      "datetime",
      new Date(skill.taughtAt).toISOString(),
    );
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: /Record instruction/ })).toBeNull();
  });

  it("records only selected students for the correct lesson and refreshes the displayed report", async () => {
    const user = userEvent.setup();
    const pending = {
      ...skill,
      status: "awaiting_instruction",
      teachingVersion: "v3",
      taughtAt: undefined,
    };
    mocks.fetch
      .mockResolvedValueOnce(response({ enabled: true, skills: [pending] }))
      .mockResolvedValueOnce(response({ recorded: 1 }))
      .mockResolvedValueOnce(
        response({ enabled: true, skills: [{ ...skill, teachingVersion: "v3" }] }),
      );
    render(await individualTeacher());
    const open = await screen.findByRole("button", { name: "Record instruction for lesson 1.3" });
    expect(screen.queryByRole("radio")).toBeNull();
    await user.click(open);
    expect(screen.getByText(/does not award mastery/)).toBeVisible();
    const confirm = screen.getByRole("button", { name: "Confirm instruction" });
    const ada = screen.getByRole("checkbox", { name: "Ada" });
    const lee = screen.getByRole("checkbox", { name: "lee" });
    expect(confirm).toBeDisabled();
    expect(ada).not.toBeChecked();
    expect(lee).not.toBeChecked();
    await user.click(screen.getByRole("button", { name: "Select all students" }));
    expect(ada).toBeChecked();
    expect(lee).toBeChecked();
    await user.click(lee);
    await user.click(confirm);
    expect(await screen.findByText("Recorded instruction for 1 student.")).toBeVisible();
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      2,
      "/api/teacher/skills",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ nodeId: skill.nodeId, version: "v3", studentIds: ["a"] }),
      }),
    );
    expect(mocks.fetch).toHaveBeenLastCalledWith(
      "/api/skills?unit=1&studentId=a",
      expect.anything(),
    );
    expect(await screen.findByText(new Date(skill.taughtAt).toLocaleDateString())).toBeVisible();
    expect(screen.queryByText("Awaiting instruction")).toBeNull();
    expect(open).toHaveFocus();
    await user.click(open);
    expect(screen.getByRole("checkbox", { name: "Ada" })).not.toBeChecked();
  });

  it("preserves the selection after an error and supports retry for multiple students", async () => {
    const report = { enabled: true, skills: [{ ...skill, teachingVersion: "v3" }] };
    mocks.fetch
      .mockResolvedValueOnce(response(report))
      .mockResolvedValueOnce(response({ error: "Could not save." }, false))
      .mockResolvedValueOnce(response({ recorded: 2 }))
      .mockResolvedValueOnce(response(report));
    render(await individualTeacher());
    fireEvent.click(await screen.findByRole("button", { name: /Record instruction/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "lee" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    const confirm = screen.getByRole("button", { name: "Confirm instruction" });
    expect(confirm).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Select all students" }));
    fireEvent.click(confirm);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save.");
    expect(screen.getByRole("checkbox", { name: "lee" })).toBeChecked();
    fireEvent.click(confirm);
    expect(await screen.findByText("Recorded instruction for 2 students.")).toBeVisible();
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      3,
      "/api/teacher/skills",
      expect.objectContaining({
        body: JSON.stringify({ nodeId: skill.nodeId, version: "v3", studentIds: ["a", "b"] }),
      }),
    );
  });

  it("hides teacher controls when reviews are disabled or no teaching version is available", async () => {
    mocks.fetch
      .mockResolvedValueOnce(
        response({
          enabled: false,
          skills: [{ ...skill, teachingVersion: "v3", taughtAt: undefined }],
        }),
      )
      .mockResolvedValueOnce(response(progress));
    render(await individualTeacher());
    expect(await screen.findByText(/Practice is not open/)).toBeVisible();
    expect(screen.queryByText(/instruction/i)).toBeNull();
    fireEvent.change(screen.getByRole("combobox", { name: "Student" }), { target: { value: "b" } });
    expect(await screen.findByText(skill.title)).toBeVisible();
    expect(screen.queryByRole("button", { name: /Record instruction/ })).toBeNull();
  });

  it("allows exclusions to meet the server limit and reports previously recorded instruction", async () => {
    const report = { enabled: true, skills: [{ ...skill, teachingVersion: "v3" }] };
    mocks.roster.mockResolvedValueOnce({
      students: Array.from({ length: 101 }, (_, index) => ({
        id: index === 0 ? "a" : String(index),
        username: "Student " + index,
      })),
    });
    mocks.fetch
      .mockResolvedValueOnce(response(report))
      .mockResolvedValueOnce(response({ recorded: 0 }))
      .mockResolvedValueOnce(response(report));
    render(await individualTeacher());
    fireEvent.click(await screen.findByRole("button", { name: /Record instruction/ }));
    fireEvent.click(screen.getByRole("button", { name: "Select all students" }));
    const confirm = screen.getByRole("button", { name: "Confirm instruction" });
    expect(confirm).toBeDisabled();
    expect(screen.getByText("Select up to 100 students at a time.")).toBeVisible();
    fireEvent.click(screen.getByRole("checkbox", { name: "Student 15" }));
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);
    expect(
      await screen.findByText("Instruction was already recorded for the selected students."),
    ).toBeVisible();
    expect(mocks.fetch).toHaveBeenCalledTimes(3);
  });

  it("posts one exact choice and shows the explanation after reloading progress", async () => {
    const user = userEvent.setup();
    const refreshed = Promise.withResolvers<ReturnType<typeof response>>();
    mocks.fetch
      .mockResolvedValueOnce(response(progress))
      .mockResolvedValueOnce(response({ correct: false, explanation: remediation }))
      .mockReturnValueOnce(refreshed.promise);
    render(await StudentSkills());
    expect(await screen.findByText(/78%/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "Cash" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText("Equipment increases.")).toBeInTheDocument();
    expect(mocks.fetch).toHaveBeenNthCalledWith(
      2,
      "/api/skills",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ nodeId: skill.nodeId, ordinal: 3, choice: 0 }),
      }),
    );
    // The refreshed report replaces the immediate message with a saved answer and explanation.
    refreshed.resolve(
      response({
        enabled: true,
        skills: [{ ...skill, retention: 0.5, question: undefined, missedCheck, remediation }],
      }),
    );
    expect(await screen.findByText(/50%/)).toBeInTheDocument();
    expect(screen.queryByRole("radio")).toBeNull();
    const feedback = screen.getByRole("status");
    expect(feedback).toHaveFocus();
    expect(within(feedback).getByText(missedCheck.prompt)).toBeVisible();
    expect(within(feedback).getByText(missedCheck.selectedAnswer)).toBeVisible();
    expect(within(feedback).getByText(remediation)).toBeVisible();
  });

  it("shows the saved question, answer and explanation to the learner and assigned teacher", async () => {
    const report = { ...skill, question: undefined, remediation, missedCheck };
    mocks.fetch.mockResolvedValue(response({ enabled: true, skills: [report] }));
    for (const page of [StudentSkills, individualTeacher]) {
      const view = render(await page());
      const unit = screen.getByRole("combobox", { name: "Unit" });
      unit.focus();
      expect(await screen.findByText(remediation)).toBeVisible();
      expect(screen.getByText("Question")).toBeVisible();
      expect(screen.getByText(missedCheck.prompt)).toBeVisible();
      expect(screen.getByText("Selected answer")).toBeVisible();
      expect(screen.getByText(missedCheck.selectedAnswer)).toBeVisible();
      expect(screen.getByText("Explanation")).toBeVisible();
      expect(unit).toHaveFocus();
      expect(screen.queryByRole("radio")).toBeNull();
      view.unmount();
    }
  });

  it("removes feedback if a retake supersedes the check during refresh", async () => {
    mocks.fetch
      .mockResolvedValueOnce(response(progress))
      .mockResolvedValueOnce(response({ correct: false, explanation: remediation }))
      .mockResolvedValueOnce(
        response({
          enabled: true,
          skills: [{ ...skill, status: "pending", question: undefined, history: [] }],
        }),
      );
    render(await StudentSkills());
    fireEvent.click(await screen.findByRole("radio", { name: "Cash" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText("Teacher review pending")).toBeVisible();
    expect(screen.queryByText(remediation)).toBeNull();
  });

  it("hides the previous answer and immediate feedback when a new independent check opens", async () => {
    const question = {
      ordinal: 4,
      prompt: "Which account is a liability?",
      choices: ["Loan", "Inventory"],
    };
    mocks.fetch
      .mockResolvedValueOnce(response(progress))
      .mockResolvedValueOnce(response({ correct: false, explanation: remediation }))
      .mockResolvedValueOnce(
        response({ enabled: true, skills: [{ ...skill, question, remediation, missedCheck }] }),
      );
    render(await StudentSkills());
    fireEvent.click(await screen.findByRole("radio", { name: "Cash" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText(question.prompt)).toBeVisible();
    expect(screen.queryByText(missedCheck.prompt)).toBeNull();
    expect(screen.queryByText(missedCheck.selectedAnswer)).toBeNull();
    expect(screen.queryByText(remediation)).toBeNull();
    expect(screen.queryByText("Check your reasoning.")).toBeNull();
  });

  it("shows saved feedback without taking focus when the learner or teacher returns", async () => {
    const report = {
      ...skill,
      question: undefined,
      retention: null,
      remediation: "Post the credit to rent payable.",
    };
    mocks.fetch.mockResolvedValue(response({ enabled: true, skills: [report] }));
    for (const page of [StudentSkills, individualTeacher]) {
      const view = render(await page());
      const unit = screen.getByRole("combobox", { name: "Unit" });
      unit.focus();
      expect(await screen.findByText(report.remediation)).toBeVisible();
      expect(screen.queryByText("Selected answer")).toBeNull();
      expect(unit).toHaveFocus();
      expect(screen.queryByRole("radio")).toBeNull();
      view.unmount();
    }
  });

  it("limits the teacher to the assigned roster and drops stale results after a transfer", async () => {
    let resolve!: (val: unknown) => void;
    mocks.fetch
      .mockImplementationOnce(
        () =>
          new Promise((done) => {
            resolve = done;
          }),
      )
      .mockResolvedValueOnce(response(progress))
      .mockResolvedValueOnce(response({ error: "Access denied." }, false));
    render(await individualTeacher());
    expect(mocks.teacher).toHaveBeenCalledWith("/teacher/skills");
    expect(mocks.roster).toHaveBeenCalledWith("roster", {
      userId: "teacher",
      includeStudents: true,
    });
    expect(mocks.fetch).toHaveBeenCalledWith("/api/skills?unit=1&studentId=a", expect.anything());
    fireEvent.change(screen.getByRole("combobox", { name: "Student" }), { target: { value: "b" } });
    expect(await screen.findByText(skill.title)).toBeInTheDocument();
    expect(screen.queryByRole("radio")).toBeNull();
    resolve(response({ enabled: true, skills: [{ ...skill, title: "Earlier student" }] }));
    fireEvent.change(screen.getByRole("combobox", { name: "Unit" }), { target: { value: "8" } });
    expect(await screen.findByRole("alert")).toHaveTextContent("Access denied.");
    expect(mocks.fetch).toHaveBeenLastCalledWith(
      "/api/skills?unit=8&studentId=b",
      expect.anything(),
    );
    expect(screen.queryByText(skill.title)).toBeNull();
    expect(screen.queryByText("Earlier student")).toBeNull();
  });

  it("does not request a student report for an empty class", async () => {
    mocks.roster.mockResolvedValueOnce({ students: [] });
    render(await TeacherSkills());
    expect(screen.getByText("No active students are assigned to you.")).toBeInTheDocument();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("keeps an unfinished choice on a different skill when a check refreshes the report", async () => {
    const other = {
      ...skill,
      nodeId: "second",
      lesson: 4,
      status: "due",
      dueAt: 1600000000000,
      question: {
        ordinal: 1,
        prompt: "Which account is a liability?",
        choices: ["Loan", "Inventory"],
      },
    };
    mocks.fetch
      .mockResolvedValueOnce(response({ enabled: true, skills: [skill, other] }))
      .mockResolvedValueOnce(response({ correct: true, explanation: "Cash increases." }))
      .mockResolvedValueOnce(
        response({ enabled: true, skills: [{ ...skill, question: undefined }, other] }),
      );
    render(await StudentSkills());
    fireEvent.click(await screen.findByRole("radio", { name: "Loan" }));
    fireEvent.click(screen.getByRole("radio", { name: "Cash" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Check answer" })[0]);
    await waitFor(() => expect(screen.queryByRole("radio", { name: "Cash" })).toBeNull());
    expect(screen.getByRole("radio", { name: "Loan" })).toBeChecked();
    expect(screen.getByText("Review due")).toBeVisible();
    expect(screen.getByText(/Next review/)).toBeVisible();
  });

  it("shows failed saves and permits a retry", async () => {
    mocks.fetch
      .mockResolvedValueOnce(response(progress))
      .mockResolvedValueOnce(response({ error: "Save failed." }, false))
      .mockResolvedValueOnce(response({ correct: true, explanation: "Cash increases." }))
      .mockResolvedValueOnce(
        response({
          enabled: true,
          skills: [{ ...skill, status: "mastered", question: undefined }],
        }),
      );
    render(await StudentSkills());
    fireEvent.click(await screen.findByRole("radio", { name: "Cash" }));
    const button = screen.getByRole("button", { name: "Check answer" });
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent("Save failed.");
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByText("Mastered")).toBeInTheDocument());
    expect(screen.getByText("Cash increases.")).toBeInTheDocument();
  });
});
