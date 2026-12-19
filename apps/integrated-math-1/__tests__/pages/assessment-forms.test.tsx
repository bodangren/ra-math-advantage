import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Page from "@/app/teacher/assessments/page";
import items from "../../curriculum/assessment-forms.json";
import practice from "../../curriculum/lesson-practice.json";

const { session, query } = vi.hoisted(() => ({ session: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  internal: { teacher: { canReviewAssessments: "active-staff" } },
  fetchInternalQuery: query,
}));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: session }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
const page = (params: { block?: string; form?: string; view?: string } = {}) =>
  Page({ searchParams: Promise.resolve(params) });
beforeEach(() => {
  vi.resetAllMocks();
  session.mockResolvedValue({
    role: "teacher",
    sub: "staff",
    username: "reader",
    organizationId: "school",
  });
  query.mockResolvedValue(true);
});
type Key = keyof typeof practice;
const calendar = readFileSync(resolve(__dirname, "../../curriculum/calendar.md"), "utf8");
const days = calendar
  .split("\n")
  .filter((line) => /^\| \d+–/.test(line))
  .flatMap((line) => line.split(" | ").slice(1));
const tests = days.flatMap((day, i) => {
  const match = /^T([\d–]+) /.exec(day);
  if (!match) return [];
  const modules = match[1].split("–").map(Number);
  return [
    {
      number: i + 1,
      sourceLessons: Object.keys(practice).filter((key) =>
        modules.includes(Number(key.split("-")[1])),
      ),
    },
  ];
});

it("requires current staff credentials for both the questions and the key", async () => {
  query.mockResolvedValue(false);
  for (const view of ["questions", "key"]) {
    await expect(page({ block: "1", form: "initial", view })).rejects.toThrow("not found");
    expect(query).toHaveBeenCalledWith("active-staff", {
      userId: "staff",
      role: "teacher",
      username: "reader",
      organizationId: "school",
    });
  }
  session.mockResolvedValue({ sub: "staff", username: "reader", role: "teacher" });
  query.mockResolvedValue(true);
  await expect(page({ block: "1", form: "initial" })).rejects.toThrow("not found");
});
it("protects every form and key before selecting content", async () => {
  for (const view of ["questions", "key"]) {
    session.mockRejectedValueOnce(Error("teacher required"));
    await expect(page({ block: "1", form: "initial", view })).rejects.toThrow("teacher required");
  }
  expect(session).toHaveBeenCalledWith("/teacher/assessments");
});
it("shows exactly two separate draft forms per test day without rendering questions or keys", async () => {
  render(await page());
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(9);
  expect(screen.getAllByRole("link", { name: /Initial test/ })).toHaveLength(9);
  expect(screen.getAllByRole("link", { name: /Retake/ })).toHaveLength(9);
  expect(screen.getByText(/85%/)).toBeVisible();
  for (const day of tests)
    expect(
      screen.getByText(
        new RegExp("Day " + day.number + " · " + day.sourceLessons.length + " questions"),
      ),
    ).toBeVisible();
  for (const item of Object.values(items))
    for (const form of Object.values(item))
      expect(document.body.textContent).not.toContain(form.prompt);
});
it.each([
  { block: "10" },
  { block: "0" },
  { block: "01" },
  { block: "2", form: "__proto__" },
  { block: "2", view: "answers" },
  { form: "initial" },
])("refuses an unknown form %j", async (params) => {
  await expect(page(params)).rejects.toThrow("not found");
});
it("covers all 93 lessons once per form and separates every key from the printed questions", async () => {
  expect(tests).toHaveLength(9);
  const slugs = tests.flatMap((day) => day.sourceLessons ?? []) as Key[];
  expect(slugs).toHaveLength(93);
  expect(Object.keys(items)).toEqual(slugs);
  expect(Object.keys(items).sort()).toEqual(Object.keys(practice).sort());
  const known = new Set(
    Object.values(practice).flatMap((t) => [
      t.paper.prompt,
      t.checkpoint.prompt,
      t.review.step.prompt,
      t.review.retry.prompt,
    ]),
  );
  for (const [index, day] of tests.entries()) {
    const block = String(index + 1);
    const ids = day.sourceLessons as Key[];
    for (const form of ["initial", "retake"] as const) {
      for (const view of ["questions", "key"]) {
        const result = render(await page({ block, form, view }));
        if (view === "key") expect(screen.getByText(/85%/)).toHaveTextContent("Draft");
        else expect(screen.queryByText(/85%/)).toBeNull();
        const list = within(screen.getByRole("list"));
        const rows = list.getAllByRole("listitem");
        expect(rows).toHaveLength(ids.length);
        expect(screen.getByText(new RegExp(2 * ids.length + " points"))).toBeVisible();
        expect(
          screen.getByText(new RegExp(view === "key" ? "Teacher key" : "Student copy")),
        ).toBeVisible();
        for (const [n, id] of ids.entries()) {
          const task = items[id][form];
          const row = rows[n].textContent!;
          expect(row).toContain(task.prompt);
          expect(row).not.toContain(items[id][form === "initial" ? "retake" : "initial"].prompt);
          if (view === "questions") {
            expect(known.has(task.prompt), id).toBe(false);
            known.add(task.prompt);
            expect(document.body.textContent).not.toContain(task.solution);
            expect(document.body.textContent).not.toContain(task.criteria);
          } else {
            expect(row).toContain(id.split("-")[1] + "." + id.split("-")[3]);
            expect(row).toContain(task.solution);
            expect(row).toContain(task.criteria);
            expect(task.solution.trim().length).toBeGreaterThan(15);
            expect(task.criteria.match(/1 point/gi), id).toHaveLength(2);
          }
        }
        result.unmount();
      }
    }
  }
}, 20000);
it("links the assessment index from the teacher dashboard and reserves teacher control", () => {
  const file = readFileSync(resolve(__dirname, "../../app/teacher/dashboard/page.tsx"), "utf8");
  expect(file).toContain('href="/teacher/assessments"');
});

it.each(["initial", "retake"] as const)(
  "accepts equivalent models and specifies proof conditions in %s",
  (form) => {
    expect(items["module-7-lesson-5"][form].criteria).toContain("same feasible region");
    expect(items["module-8-lesson-3"][form].criteria).toContain("equivalent annual");
    expect(items["module-8-lesson-5"][form].criteria).toContain("equivalent");
    expect(items["module-12-lesson-6"][form].prompt).toContain("two-column proof");
    expect(items["module-13-lesson-5"][form].prompt).toContain("share one full edge");
    expect(items["module-14-lesson-5"][form].prompt).toContain("right triangle congruence");
  },
);
