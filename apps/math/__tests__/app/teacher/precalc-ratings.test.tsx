import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Page from "@/app/teacher/[course]/students/[studentId]/competency/page";
import { POST } from "@/app/api/precalc/teacher/course/route";
const write = vi.hoisted(() => vi.fn().mockResolvedValue(1000));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherRequestClaims: async () => ({ sub: "teacher" }),
  requireTeacherSessionClaims: async () => ({ sub: "teacher" }),
}));
vi.mock("@/lib/courses/catalog", () => ({
  availableCourses: [{ courseKey: "precalc" }, { courseKey: "im3" }],
  enrolledCourses: async () => [{ courseKey: "precalc" }, { courseKey: "im3" }],
}));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    teacher: { getTeacherStudentCompetencyDetail: "detail", recordCompetency: "save" },
    auth: { listCourseAccess: "access" },
  },
  fetchInternalMutation: write,
  fetchInternalQuery: async (ref: string) =>
    ref === "access"
      ? [{ courseKey: "precalc", status: "active" }]
      : {
          username: "lee",
          studentId: "learner",
          history: [],
          competencies: [
            {
              standardId: "std",
              standardCode: "F-IF",
              standardDescription: "Interpret functions.",
              masteryLevel: 72,
            },
          ],
          apRatings: [{ standardId: "std", rating: 0, updatedAt: 100 }],
        },
}));
afterEach(() => {
  vi.unstubAllGlobals();
  write.mockClear();
});
const page = (course: string) =>
  Page({
    params: Promise.resolve({ course, studentId: "learner" }),
    searchParams: Promise.resolve({ classId: "class" }),
  });
const post = (body: string) =>
  POST(
    new Request("https://school.example/api/precalc/teacher/course", {
      method: "POST",
      headers: { origin: "https://school.example" },
      body,
    }),
  );
it("saves a teacher rating through the AP course route and leaves the recorded result alone", async () => {
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    expect(url).toBe("/api/precalc/teacher/course");
    return post(String(init.body));
  });
  render(await page("precalc"));
  fireEvent.change(screen.getByLabelText("AP standard"), { target: { value: "std" } });
  expect(screen.getByText(/^Saved · Not correct yet/)).toBeVisible();
  fireEvent.change(screen.getByLabelText("Teacher rating"), { target: { value: "4" } });
  fireEvent.click(screen.getByRole("button", { name: "Save rating" }));
  expect(await screen.findByText(/^Saved · Correct/)).toBeVisible();
  expect(write).toHaveBeenCalledWith("save", {
    userId: "teacher",
    classId: "class",
    studentId: "learner",
    standardId: "std",
    rating: 4,
  });
  expect(screen.getByRole("cell", { name: "Partly correct" })).toBeVisible();
  write.mockRejectedValueOnce(new Error("withdrawn"));
  fireEvent.change(screen.getByLabelText("Teacher rating"), { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "Save rating" }));
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.getByText(/^Saved · Correct/)).toBeVisible();
});
it("keeps AP ratings off the Integrated Math screen", async () => {
  render(await page("im3"));
  expect(screen.queryByLabelText("AP standard")).toBeNull();
});
it("rejects invalid ratings and client-supplied teacher identities", async () => {
  for (const extra of [
    { rating: -1 },
    { rating: 1.5 },
    { rating: 5 },
    { rating: "2" },
    { userId: "other" },
  ]) {
    const res = await post(
      JSON.stringify({
        action: "recordCompetency",
        studentId: "learner",
        standardId: "std",
        rating: 2,
        ...extra,
      }),
    );
    expect(res.status).toBe(400);
  }
  expect(write).not.toHaveBeenCalled();
});
