import { render, screen, within } from "@testing-library/react";
import { getFunctionName } from "convex/server";
import { beforeEach, expect, it, vi } from "vitest";
import LessonsPage from "@/app/student/[course]/lesson/page";
import topicIndex from "@/curriculum/precalc/source/college-board/ced-topic-index.json";

const { session, query } = vi.hoisted(() => ({ session: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: session }));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: query,
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw Error(path);
  },
  notFound: () => {
    throw Error("Unknown course");
  },
}));

const base = "/student/precalc/lesson";
const page = (view?: string, cursor?: string) =>
  LessonsPage({
    params: Promise.resolve({ course: "precalc" }),
    searchParams: Promise.resolve({ view, cursor, learnerId: "other" }),
  });

beforeEach(() => {
  session.mockReset().mockResolvedValue({ sub: "signed" });
  query.mockReset();
});

it("groups all 58 AP topics by unit and resumes only the assigned topic", async () => {
  const lessons = topicIndex.units.flatMap((unit) =>
    unit.topics.map(({ id, title }) => ({
      id,
      title,
      topic: id,
      resume: id === "3.13",
      reflection: id === "1.1" ? "Reviewed" : id === "1.2" ? "Submitted" : "Not started",
    })),
  );
  query
    .mockResolvedValueOnce([{ courseKey: "precalc", status: "active" }])
    .mockResolvedValueOnce(lessons);
  render(await page());
  expect(session).toHaveBeenCalledWith(base);
  const [ref, args] = query.mock.calls[1];
  expect(getFunctionName(ref)).toBe("precalc/course:getLessons");
  expect(args).toEqual({ learnerId: "signed", asOf: expect.any(Number) });
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(4);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(58);
  for (const unit of topicIndex.units) {
    const group = screen.getByRole("heading", { name: `Unit ${unit.unit}` }).closest("section")!;
    const links = within(group).getAllByRole("link");
    expect(links).toHaveLength(unit.topics.length);
    for (const [i, topic] of unit.topics.entries()) {
      expect(links[i]).toHaveAccessibleName(`${topic.id} ${topic.title}`);
      expect(links[i]).toHaveAttribute("href", base + "/" + topic.id);
    }
  }
  expect(items[0]).toHaveTextContent("Reflection reviewed");
  expect(items[1]).toHaveTextContent("Reflection submitted");
  expect(items[2]).toHaveTextContent("Reflection not started");
  expect(screen.getByRole("link", { name: /^Continue/ })).toHaveAttribute("href", base + "/3.13");
});

it.each(["completed", "unpublished"])(
  "keeps history available without a resume link for %s lessons",
  async (state) => {
    const published = state === "completed";
    const lesson = {
      id: "first",
      topic: "1.1",
      title: "Change in Tandem",
      reflection: "Submitted",
      resume: false,
    };
    query
      .mockResolvedValueOnce([{ courseKey: "precalc", status: "completed" }])
      .mockResolvedValueOnce(published ? [lesson] : []);
    render(await page());
    expect(screen.queryByRole("link", { name: /^Continue/ })).toBeNull();
    expect(
      screen.getByText(published ? /all reflections/ : /No lessons are published/),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "My written work" })).toHaveAttribute(
      "href",
      base + "?view=history",
    );
  },
);

it("shows submission and grading times and links back to the newest work after course completion", async () => {
  query
    .mockResolvedValueOnce([{ courseKey: "precalc", status: "completed" }])
    .mockResolvedValueOnce({
      page: [
        {
          _id: "earlier",
          topic: "1.6",
          lessonTitle: "End behavior",
          phaseTitle: "Reflection",
          createdAt: Date.UTC(2026, 11, 1),
          gradedAt: Date.UTC(2026, 11, 2),
          version: 3,
          current: false,
          prompts: [],
          response: "My work",
          score: 0,
          maxScore: 2,
        },
      ],
      isDone: true,
    });
  render(await page("history", "older"));
  expect(screen.getByRole("article")).toHaveTextContent("Submitted 2026-12-01 00:00:00 UTC");
  expect(screen.getByRole("article")).toHaveTextContent("Last reviewed 2026-12-02 00:00:00 UTC");
  expect(screen.getByRole("link", { name: "Newest submissions" })).toHaveAttribute(
    "href",
    base + "?view=history",
  );
  expect(screen.getByRole("link", { name: "All lessons" })).toHaveAttribute("href", base);
  expect(screen.queryByText("Teacher key")).toBeNull();
});

it("shows an empty history without a link to older work", async () => {
  query
    .mockResolvedValueOnce([{ courseKey: "precalc", status: "active" }])
    .mockResolvedValueOnce({ page: [], isDone: true });
  render(await page("history"));
  expect(screen.getByText(/No written work/)).toBeVisible();
  expect(screen.queryByRole("link", { name: "Older submissions" })).toBeNull();
});

it.each(["lessons", "history"])(
  "checks the student session and AP enrollment before opening %s",
  async (view) => {
    session.mockRejectedValueOnce(Error("Sign in"));
    await expect(page(view)).rejects.toThrow("Sign in");
    expect(query).not.toHaveBeenCalled();
    query.mockResolvedValueOnce([
      { courseKey: "im3", status: "active" },
      { courseKey: "precalc", status: "withdrawn" },
    ]);
    await expect(page(view)).rejects.toThrow("/student/dashboard");
    expect(query).toHaveBeenCalledTimes(1);
    const [ref, args] = query.mock.calls[0];
    expect(getFunctionName(ref)).toBe("auth:listCourseAccess");
    expect(args).toEqual({ profileId: "signed" });
  },
);
