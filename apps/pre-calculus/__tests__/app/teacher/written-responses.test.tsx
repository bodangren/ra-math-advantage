import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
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

it("offers a key only for the matching topic, phase, edition and original prompt", async () => {
  const lesson = readFileSync(
    "curriculum/modules/unit-04-parameters-vectors-matrices/lesson-4-14/lesson.md",
    "utf8",
  );
  const prompt = lesson
    .split("## Guided Practice\n\n### Section: text")[1]
    .split("## Independent Practice")[0]
    .trim();
  const row = {
    _id: "match",
    createdAt: 1,
    topic: "4.14",
    lessonTitle: "Matrices Modeling Transitions Between Two States",
    version: 3,
    phaseTitle: "Guided Practice",
    response: "My solution",
    prompts: [prompt],
  };
  mocks.query.mockResolvedValueOnce({
    name: "Test",
    username: "test",
    isDone: true,
    page: [
      row,
      ...[
        { version: 2 },
        { topic: "4.13" },
        { phaseTitle: "Reflection" },
        { prompts: ["Changed"] },
        { prompts: [prompt, "Additional prompt"] },
      ].map((change, i) => ({ ...row, ...change, _id: String(i) })),
    ],
  });
  const { container } = render(await page());
  expect(screen.getAllByText("Teacher key")).toHaveLength(1);
  const details = screen.getByText("Teacher key").closest("details")!;
  expect(details.open).toBe(false);
  expect(details).toHaveTextContent("Half of the water in North stays there");
  expect(details).not.toHaveTextContent("Both starting groups send");
  expect(container.querySelector(".katex-error")).toBeNull();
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
  expect(screen.getByRole("link", { name: "Older responses" })).toHaveAttribute(
    "href",
    "/teacher/gradebook/learner?cursor=next%2B%2F%3D",
  );
  expect(screen.getByRole("link", { name: "Newest responses" })).toHaveAttribute(
    "href",
    "/teacher/gradebook/learner",
  );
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
