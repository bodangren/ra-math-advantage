import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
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
  sessionStorage.clear();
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

  it("restores only this student's current module, in order and without saving keys", async () => {
    const request = vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/complete")) return Response.json({ success: true });
      const { answer } = JSON.parse(String(init.body));
      return Response.json({ correct: true, correctAnswer: answer, explanation: "Checked here." });
    });
    vi.stubGlobal("fetch", request);
    const view = render(await openModule("1"));
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "2" } });
    fireEvent.click(screen.getByText("Start Test"));
    const first = screen.getAllByRole("button")[1] as HTMLButtonElement;
    fireEvent.click(first);
    fireEvent.click(screen.getByText("Check answer"));
    fireEvent.click(await screen.findByText("Continue", { selector: "button" }));
    const options = () => screen.getAllByRole<HTMLButtonElement>("button").map((b) => b.value);
    const second = options();
    fireEvent.click(screen.getAllByRole("button")[2]);
    const stored = sessionStorage.getItem(sessionStorage.key(0)!)!;
    expect(stored).not.toMatch(/correctAnswer|correctIndex|explanation|Checked here|student/i);
    const { attemptId } = JSON.parse(stored);
    expect(attemptId).toBeTruthy();

    requireStudent.mockResolvedValueOnce({ sub: "other" });
    view.rerender(await openModule("1"));
    expect(screen.getByText("Start Test")).toBeVisible();
    view.rerender(await openModule("2"));
    expect(screen.getByText("Start Test")).toBeVisible();
    view.rerender(await openModule("1"));
    expect(await screen.findByText("Question 2 of 2")).toBeVisible();
    expect(options()).toEqual(second);
    expect(screen.getAllByRole("button")[2]).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByText("Check answer"));
    await screen.findByText("Checked here.");
    view.unmount();
    render(await openModule("1"));
    fireEvent.click(await screen.findByText("Continue", { selector: "button" }));
    await waitFor(() => expect(sessionStorage.length).toBe(0));
    const saves = request.mock.calls.filter(([url]) => url.endsWith("/complete"));
    expect(saves).toHaveLength(1);
    expect(JSON.parse(String(saves[0][1].body))).toMatchObject({
      attemptId,
      answers: [{ answer: first.value }, { answer: second[2] }],
    });
  });

  it("starts normally when tab storage is unavailable", async () => {
    const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage unavailable");
    });
    try {
      render(await openModule("1"));
      fireEvent.click(screen.getByText("Start Test"));
      expect(screen.getByText(/Question 1 of /)).toBeVisible();
    } finally {
      blocked.mockRestore();
    }
  });

  it("does not restore a question that has changed since the test started", async () => {
    const page = render(await openModule("1"));
    fireEvent.click(screen.getByText("Start Test"));
    page.unmount();
    const key = sessionStorage.key(0)!;
    const saved = JSON.parse(sessionStorage.getItem(key)!);
    saved.questions[0].prompt = "An earlier question";
    sessionStorage.setItem(key, JSON.stringify(saved));
    render(await openModule("1"));
    expect(screen.getByText("Start Test")).toBeVisible();
    expect(screen.queryByText("An earlier question")).toBeNull();
  });

  it("keeps the first answer when the restored feedback needs another request", async () => {
    const page = render(await openModule("1"));
    fireEvent.click(screen.getByText("Start Test"));
    const [selected, correct] = screen.getAllByRole<HTMLButtonElement>("button");
    const feedback = { correct: false, correctAnswer: correct.value, explanation: "Review this." };
    const request = vi
      .fn()
      .mockResolvedValueOnce(Response.json(feedback))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json(feedback));
    vi.stubGlobal("fetch", request);
    fireEvent.click(selected);
    fireEvent.click(screen.getByText("Check answer"));
    await screen.findByText("Review this.");
    page.unmount();
    render(await openModule("1"));
    fireEvent.click(await screen.findByText("Try again"));
    expect(await screen.findByText("Review this.")).toBeVisible();
    expect(request.mock.calls[2]).toEqual(request.mock.calls[0]);
    expect(screen.getByText("Your answer").closest("button")).toHaveValue(selected.value);
  });

  it("keeps the original duration across a failed save and a later reload", async () => {
    const start = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(start);
    const saves: string[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const body = String(init.body);
      if (url.endsWith("/complete")) {
        saves.push(body);
        return new Response(null, { status: saves.length === 1 ? 503 : 200 });
      }
      return Response.json({
        correct: true,
        correctAnswer: JSON.parse(body).answer,
        explanation: "Checked.",
      });
    });
    try {
      const startOne = () => {
        fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "1" } });
        fireEvent.click(screen.getByText("Start Test"));
        fireEvent.click(screen.getAllByRole("button")[0]);
        fireEvent.click(screen.getByText("Check answer"));
      };
      const finish = async () => {
        const next = await screen.findByText("Continue", { selector: "button" });
        await act(async () => {
          fireEvent.click(next);
        });
      };
      const page = render(await openModule("4"));
      startOne();
      clock.mockReturnValue(start + 30_000);
      await finish();
      await screen.findByText("Retry save");
      expect(JSON.parse(saves[0]).durationSeconds).toBe(30);
      page.unmount();

      const key = sessionStorage.key(0)!;
      const original = sessionStorage.getItem(key)!;
      sessionStorage.setItem(key, JSON.stringify({ ...JSON.parse(original), durationSeconds: -1 }));
      const invalid = render(await openModule("4"));
      expect(screen.getByText("Start Test")).toBeVisible();
      invalid.unmount();
      sessionStorage.setItem(key, original);

      clock.mockReturnValue(start + 630_000);
      render(await openModule("4"));
      await finish();
      expect(saves[1]).toBe(saves[0]);
      await waitFor(() => expect(sessionStorage.length).toBe(0));
      fireEvent.click(screen.getByText("Retry Test"));
      startOne();
      clock.mockReturnValue(start + 641_000);
      await finish();
      expect(JSON.parse(saves[2]).durationSeconds).toBe(11);
    } finally {
      clock.mockRestore();
    }
  });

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
    const retry = await screen.findByRole("button", { name: "Retry save" });
    expect(sessionStorage.length).toBe(1);
    fireEvent.click(retry);
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(request.mock.calls[2]).toEqual(request.mock.calls[1]);
    await waitFor(() => expect(sessionStorage.length).toBe(0));
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
