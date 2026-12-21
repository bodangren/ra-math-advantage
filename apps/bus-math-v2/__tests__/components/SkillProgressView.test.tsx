import { render, screen, fireEvent, waitFor } from "@testing-library/react";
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
  internal: { teacher: { getTeacherDashboardData: "roster" } },
}));

const skill = {
  nodeId: "math.bm2.skill.1.3",
  lesson: 3,
  lessonSlug: "unit-1-lesson-3",
  title: "Record both effects",
  status: "practicing",
  gaps: [],
  criteria: [{ description: "Check the ending balance.", points: 1, maxPoints: 2, missing: false }],
  dueAt: null,
  retention: 0.78,
  history: [{ at: 1, correct: false }],
  question: { ordinal: 3, prompt: "Which amount changes?", choices: ["Cash", "Equipment"] },
};
const response = (body: unknown, ok = true) => ({ ok, json: async () => body });
const progress = { enabled: true, skills: [skill] };

describe("Business Math skill progress", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal("fetch", mocks.fetch);
    mocks.teacher.mockResolvedValue({ sub: "teacher" });
    mocks.roster.mockResolvedValue({
      students: [
        { id: "a", displayName: "Ada", username: "ada" },
        { id: "b", username: "lee" },
      ],
    });
  });
  afterEach(() => vi.unstubAllGlobals());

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
    expect(screen.getByText("Classify accounts")).toBeInTheDocument();
    expect(screen.getByText("Check the ending balance.")).toBeInTheDocument();
    expect(screen.getByText("Missing evidence")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open lesson 1.3" })).toHaveAttribute(
      "href",
      "/student/lesson/unit-1-lesson-3",
    );
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("posts one exact choice and shows the explanation after reloading progress", async () => {
    const user = userEvent.setup();
    mocks.fetch
      .mockResolvedValueOnce(response(progress))
      .mockResolvedValueOnce(response({ correct: false, explanation: "Equipment increases." }))
      .mockResolvedValueOnce(
        response({ enabled: true, skills: [{ ...skill, retention: 0.5, question: undefined }] }),
      );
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
    expect(await screen.findByText(/50%/)).toBeInTheDocument();
    expect(screen.queryByRole("radio")).toBeNull();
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
    render(await TeacherSkills());
    expect(mocks.teacher).toHaveBeenCalledWith("/teacher/skills");
    expect(mocks.roster).toHaveBeenCalledWith("roster", { userId: "teacher" });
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
