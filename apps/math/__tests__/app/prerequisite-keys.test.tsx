// @vitest-environment node
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import Teacher from "@/app/teacher/[course]/assessments/page";
import Im3 from "@/app/teacher/assessments/page";
import Student from "@/app/student/[course]/prerequisites/page";
import lessons from "@/curriculum/prerequisite-lessons.json";
import { links } from "@/curriculum/prerequisite-practice.json";

const { teacher, access } = vi.hoisted(() => ({ teacher: vi.fn(), access: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: teacher,
  requireStudentSessionClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    auth: { listCourseAccess: "courses" },
    study: { getPrerequisiteAnswers: "history" },
    integrated: { getLesson: "lesson" },
  },
  fetchInternalQuery: (ref: string, args: object) =>
    ref === "history"
      ? { canSubmit: true, results: [] }
      : ref === "lesson"
        ? Promise.resolve({ unassigned: true })
        : access(ref, args),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("missing");
  },
  redirect: (path: string) => {
    throw Error(path);
  },
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock("next/image", () => ({ default: ({ alt }: { alt: string }) => <span>{alt}</span> }));

async function page(
  course: string,
  query: { prerequisites?: string | string[]; block?: string; skill?: string } = {},
) {
  return renderToStaticMarkup(
    await Teacher({ params: Promise.resolve({ course }), searchParams: Promise.resolve(query) }),
  );
}
beforeEach(() => {
  teacher.mockResolvedValue({ sub: "staff", role: "teacher" });
  access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
});
it("requires a teacher and the selected course before showing the key index or any key", async () => {
  const slug = "module-1-lesson-1";
  for (const prerequisites of ["all", slug]) {
    teacher.mockRejectedValueOnce(Error("not a teacher"));
    await expect(page("im3", { prerequisites })).rejects.toThrow("not a teacher");
    await expect(page("im1", { prerequisites })).rejects.toThrow("/teacher/dashboard");
  }
  for (const query of [
    { prerequisites: "" },
    { prerequisites: ["all"] },
    { prerequisites: "unknown" },
    { prerequisites: slug, block: "1" },
    { prerequisites: "all", skill: "one" },
  ])
    await expect(page("im3", query)).rejects.toThrow("missing");
});

it.each(["im1", "im2", "im3", "precalc"])(
  "links the %s assessment index to its own teacher keys",
  async (course) => {
    access.mockResolvedValue([{ courseKey: course, status: "active" }]);
    const root = "/teacher/" + course + "/assessments";
    const home =
      course === "im3"
        ? renderToStaticMarkup(await Im3({ searchParams: Promise.resolve({}) }))
        : await page(course);
    expect(home).toContain('href="' + root + '?prerequisites=all"');
    const index = await page(course, { prerequisites: "all" });
    const rows = lessons.filter((row) => row.course === course && row.target);
    expect(index.match(/\?prerequisites=/g)).toHaveLength(rows.length);
    for (const { slug } of rows)
      expect(index).toContain('href="' + root + "?prerequisites=" + slug + '"');
  },
);

it("keeps all 417 answers on the corresponding teacher pages and out of student pages", async () => {
  const keys = JSON.parse(
    readFileSync("app/teacher/[course]/assessments/prerequisite-keys.json", "utf8"),
  );
  let count = 0;
  for (const { slug, code, course, target } of lessons) {
    if (!target) continue;
    access.mockResolvedValue([{ courseKey: course, status: "active" }]);
    const teacherPage = await page(course, { prerequisites: slug });
    const studentPage = renderToStaticMarkup(
      await Student({
        params: Promise.resolve({ course }),
        searchParams: Promise.resolve({ lesson: slug }),
      }),
    );
    const items = links.filter((row) => row.target === code);
    expect(teacherPage.match(/<article/g)).toHaveLength(items.length);
    expect(studentPage).not.toContain("Teacher key");
    for (const row of items) {
      const answers = keys[row.from + ">" + row.to];
      for (const part of ["check", "practice", "retry"] as const) {
        const anchor = `id="prerequisite-${row.from}-${row.to}-${part}"`;
        expect(teacherPage.split(anchor)).toHaveLength(2);
        const answer = renderToStaticMarkup(<>{answers[part]}</>);
        expect(teacherPage.split(anchor)[1].split("</section>")[0]).toContain(answer);
        expect(teacherPage).toContain(renderToStaticMarkup(<>{row[part].split(" @")[0]}</>));
        expect(studentPage).not.toContain(answer);
        count++;
      }
    }
  }
  expect(count).toBe(417);
});
