import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import PracticeTestModulePage from "@/app/student/[course]/study/practice-tests/[moduleNumber]/page";
import type { StudentPracticeTestConfig } from "@/lib/practice-tests/types";

const requireStudent = vi.hoisted(() => vi.fn().mockResolvedValue({ sub: "student" }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: requireStudent }));
vi.mock("next/navigation", () => ({
  notFound() {
    throw new Error("Not found");
  },
}));
const openModule = (moduleNumber: string) =>
  PracticeTestModulePage({ params: Promise.resolve({ course: "im3", moduleNumber }) });

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("Practice test module page", () => {
  it("requires a student session before it returns test content", async () => {
    requireStudent.mockRejectedValueOnce(new Error("Sign in"));
    await expect(openModule("1")).rejects.toThrow("Sign in");
    expect(requireStudent).toHaveBeenCalledWith("/student/im3/study/practice-tests/1");
  });

  it.each(["", "0", "01", " 2", "3.5", "5a", "6e1", "+7", "10", "-9"])(
    "rejects a noncanonical module number %j",
    async (id) => {
      await expect(openModule(id)).rejects.toThrow("Not found");
    },
  );

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9])(
    "starts module %i with no answer keys in client props",
    async (id) => {
      const page = await openModule(String(id));
      const config: StudentPracticeTestConfig = page.props.moduleConfig;
      expect(config.moduleNumber).toBe(id);
      expect(JSON.stringify(page.props)).not.toMatch(
        /correctAnswer|correctIndex|distractors|explanation":/,
      );
      expect(config.questions.length).toBeGreaterThan(0);
      expect(new Set(config.questions.map((q) => q.id)).size).toBe(config.questions.length);
      expect(new Set(config.questions.map((q) => q.lessonId))).toEqual(
        new Set(config.lessons.map((l) => l.lessonId)),
      );
      for (const q of config.questions) {
        expect(Object.keys(q).sort()).toEqual(["choices", "id", "lessonId", "prompt"]);
        expect(new Set(q.choices).size, q.id).toBe(4);
      }
      render(page);
      expect(screen.getByText(/for practice only/i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Start Test" }));
      expect(screen.getByText(/Question 1 of /)).toBeInTheDocument();
      expect(screen.getAllByRole("button")).toHaveLength(5);
      expect(screen.getByText("Check answer")).toBeDisabled();
    },
  );

  it("sends only selected answers for a short attempt and reuses the attempt ID on a save retry", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    render(await openModule("4"));
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Start Test" }));
    const option = screen.getAllByRole("button")[0];
    const submitted = (option as HTMLButtonElement).value;
    request
      .mockResolvedValueOnce(
        Response.json({
          correct: false,
          explanation: "Review this step.",
          correctAnswer: (screen.getAllByRole("button")[1] as HTMLButtonElement).value,
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ success: true, score: 0, questionCount: 1 }));
    expect(request).not.toHaveBeenCalled();
    fireEvent.click(option);
    expect(request).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Check answer"));
    fireEvent.click(await screen.findByText("Continue", { selector: "button" }));
    expect(screen.queryByText("0/0")).toBeNull();
    expect(request.mock.calls[0][0]).toBe("/api/practice-tests/check");
    const check = JSON.parse(request.mock.calls[0][1].body);
    expect(check).toEqual({
      moduleNumber: 4,
      questionId: expect.any(String),
      answer: submitted,
    });
    expect(request.mock.calls[1][0]).toBe("/api/practice-tests/complete");
    const result = JSON.parse(request.mock.calls[1][1].body);
    expect(result).toEqual({
      moduleNumber: 4,
      attemptId: expect.any(String),
      durationSeconds: expect.any(Number),
      answers: [{ questionId: check.questionId, answer: check.answer }],
    });
    fireEvent.click(screen.getByText("Review missed questions"));
    expect(request).toHaveBeenCalledTimes(2);
    fireEvent.click(await screen.findByRole("button", { name: "Retry save" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(request.mock.calls[2]).toEqual(request.mock.calls[1]);
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
