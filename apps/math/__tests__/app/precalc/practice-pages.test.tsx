import { it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getFunctionName } from "convex/server";
import TeacherResponses from "@/app/teacher/[course]/review/gradebook/[student]/page";
import Practice from "@/app/student/[course]/assessments/page";
import Modeling from "@/app/student/[course]/modeling/page";
import TeacherForms from "@/app/teacher/[course]/assessments/page";
import TeacherModeling from "@/app/teacher/[course]/modeling/page";
import tasks from "@/curriculum/precalc/modeling.json";
const { query, access } = vi.hoisted(() => ({ query: vi.fn(), access: vi.fn() }));
vi.mock("@/lib/courses/access", () => ({ requireCourse: access }));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: query,
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("Unknown course");
  },
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
const route = { params: Promise.resolve({ course: "precalc" }), searchParams: Promise.resolve({}) };
it("requires the AP course on every route before loading work", async () => {
  access.mockResolvedValue({ courseKey: "im3", claims: { sub: "other" } });
  for (const page of [Practice, Modeling, TeacherForms, TeacherModeling])
    await expect(page(route)).rejects.toThrow("Unknown course");
  expect(query).not.toHaveBeenCalled();
});
it("opens the current checks alongside lesson progress and preserves the shared conversion history", async () => {
  access.mockResolvedValue({ courseKey: "precalc", claims: { sub: "learner" } });
  query.mockResolvedValue([
    {
      topic: "3.3",
      title: "Angles",
      reflection: "Reviewed",
      checks: [{ row: 912, title: "Convert coordinates" }],
    },
    { topic: "3.13", title: "Polar coordinates", reflection: "Submitted", checks: [] },
  ]);
  const html = renderToStaticMarkup(await Practice(route));
  expect(access).toHaveBeenLastCalledWith("student", route.params, "/student/precalc/assessments");
  expect(getFunctionName(query.mock.calls[0][0])).toBe("precalc/course:getPracticeIndex");
  expect(query.mock.calls[0][1].learnerId).toBe("learner");
  expect(html).toContain("/student/precalc/lesson/3.3/checks/912?from=3.13");
  expect(html).toContain("/student/precalc/lesson/3.13");
  expect(html).toContain("Reviewed");
  expect(html).toContain("Submitted");
  expect(html).not.toContain("/teacher/");
});
it("only displays questions for student modeling and blocks test keys and retakes", async () => {
  access.mockResolvedValue({ courseKey: "precalc", claims: { sub: "learner" } });
  for (const unit of ["2", "3"]) {
    const html = renderToStaticMarkup(
      await Modeling({ ...route, searchParams: Promise.resolve({ unit }) }),
    );
    expect(access).toHaveBeenLastCalledWith("student", route.params, "/student/precalc/modeling");
    for (const task of tasks.filter((t) => t.unit === Number(unit)))
      for (const part of task.parts) {
        const text = renderToStaticMarkup(<p>{part.prompt}</p>);
        expect(html).toContain(text);
        expect(html).not.toContain(renderToStaticMarkup(<p>{part.solution}</p>));
      }
    expect(html).not.toContain("/teacher/");
  }
  for (const page of [Practice, Modeling])
    await expect(
      page({ ...route, searchParams: Promise.resolve({ unit: "2", view: "key", form: "retake" }) }),
    ).rejects.toThrow("Unknown course");
});

it("opens reflection status separately from grades and protects the teacher route", async () => {
  const params = Promise.resolve({ course: "precalc", student: "learner" });
  const searchParams = Promise.resolve({ progress: "1" });
  access.mockResolvedValue({ courseKey: "precalc", claims: { sub: "teacher" } });
  query.mockResolvedValue({
    name: "Lee",
    username: "lee",
    topics: [{ topic: "3.1", title: "Angles", reflection: "Reviewed" }],
  });
  const page = renderToStaticMarkup(await TeacherResponses({ params, searchParams }));
  expect(access).toHaveBeenLastCalledWith(
    "teacher",
    params,
    "/teacher/precalc/review/gradebook/learner",
  );
  expect(getFunctionName(query.mock.lastCall![0])).toBe("precalc/course:getTeacherTopicProgress");
  expect(query.mock.lastCall![1]).toEqual({ teacherId: "teacher", learnerId: "learner" });
  expect(page).toContain("Angles");
  expect(page).toContain("Reviewed");
  expect(page).toContain("/teacher/precalc/students/learner/competency");
  expect(page).toContain("/teacher/precalc/review/gradebook/learner?practice=1");
  query.mockRejectedValueOnce(new Error("Forbidden"));
  expect(renderToStaticMarkup(await TeacherResponses({ params, searchParams }))).toContain(
    'role="alert"',
  );
  await expect(
    TeacherResponses({ params, searchParams: Promise.resolve({ progress: "1", practice: "1" }) }),
  ).rejects.toThrow("Unknown course");
  access.mockResolvedValue({ courseKey: "im1", claims: { sub: "teacher" } });
  await expect(TeacherResponses({ params, searchParams })).rejects.toThrow("Unknown course");
});
