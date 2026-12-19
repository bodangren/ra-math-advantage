import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Page from "@/app/teacher/assessments/page";
import lessons from "../../../curriculum/lessons.json";
import calendar from "../../../curriculum/calendar.json";
import items from "../../../curriculum/assessment-forms.json";
import paper from "../../../curriculum/independent-paper.json";
import review from "../../../curriculum/checkpoint-review.json";
import questions from "../../../curriculum/questions.json";

const session = vi.hoisted(() => vi.fn());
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
  session.mockResolvedValue({ role: "teacher" });
});
const tests = calendar.periods.filter((day) => day.dayType === "test");
type Key = keyof typeof questions;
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
it("covers all 96 lessons once per form and separates every key from the printed questions", async () => {
  expect(tests).toHaveLength(9);
  const slugs = tests.flatMap((day) => day.sourceLessons ?? []) as Key[];
  expect(slugs).toHaveLength(96);
  expect(Object.keys(items)).toEqual(slugs);
  expect(Object.keys(items).sort()).toEqual(Object.keys(questions).sort());
  const known = new Set(
    slugs.flatMap((s) => [
      questions[s].prompt,
      paper[s].prompt,
      review[s].step.prompt,
      review[s].retry.prompt,
    ]),
  );
  for (const [index, day] of tests.entries()) {
    const block = String(index + 1);
    const ids = day.sourceLessons as Key[];
    expect(ids).toEqual(
      lessons.filter((l) => day.assessmentModules?.includes(l.unitNumber)).map((l) => l.slug),
    );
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
  const file = readFileSync(resolve(__dirname, "../../../app/teacher/dashboard/page.tsx"), "utf8");
  expect(file).toContain('href="/teacher/assessments"');
  for (const day of tests) expect(day.task).toContain("teacher");
});

it.each(["initial", "retake"] as const)(
  "includes applications in the polygon and trigonometry tests for %s",
  (form) => {
    expect(items["module-2-lesson-1"][form].prompt).toMatch(/path/i);
    expect(items["module-13-lesson-5"][form].prompt).toMatch(/sensor/i);
    expect(items["module-10-lesson-5"][form].criteria).toMatch(/greater than 1/);
  },
);
