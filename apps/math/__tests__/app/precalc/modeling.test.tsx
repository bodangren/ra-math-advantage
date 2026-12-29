import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import Page from "@/app/teacher/[course]/modeling/page";
import tasks from "@/curriculum/precalc/modeling.json";
import unit2 from "@/curriculum/precalc/implementation/class-period-packages/unit-2.json";
import unit3 from "@/curriculum/precalc/implementation/class-period-packages/unit-3.json";

const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/access", () => ({
  requireCourse: async (role: string, params: Promise<{ course: string }>, path: string) => {
    expect(role).toBe("teacher");
    const claims = await session(path);
    return { claims, courseKey: (await params).course };
  },
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
const page = (unit?: string, view?: string) =>
  Page({
    params: Promise.resolve({ course: "precalc" }),
    searchParams: Promise.resolve({ unit, view }),
  });
it("protects practice sheets and keys, including invalid search parameters", async () => {
  for (const v of ["questions", "key"]) {
    session.mockRejectedValueOnce(Error("denied"));
    await expect(page("3", v)).rejects.toThrow("denied");
  }
  expect(session).toHaveBeenCalledWith("/teacher/precalc/modeling");
  for (const [unit, view] of [
    ["1", "questions"],
    ["2", "keys"],
    ["03", "key"],
    [undefined, "key"],
  ])
    await expect(page(unit, view)).rejects.toThrow("not found");
});
it("lists both classroom days without any questions or solutions", async () => {
  render(await page());
  expect(screen.getAllByRole("link", { name: /questions/i })).toHaveLength(2);
  expect(document.body.textContent).not.toContain("85%");
  for (const task of tasks) expect(document.body.textContent).not.toContain(task.context);
});
it("matches all five task models with their calculator rules and two-point parts", () => {
  expect(tasks.map((t) => [t.unit, t.model])).toEqual([
    [2, 1],
    [2, 2],
    [2, 4],
    [3, 3],
    [3, 4],
  ]);
  for (const t of tasks) {
    expect(t.context).toContain(
      t.model < 3 ? "Use a graphing calculator" : "Do not use a calculator",
    );
    expect(t.parts).toHaveLength(3);
    for (const p of t.parts) {
      expect(p.criteria.match(/1 point for/g)).toHaveLength(2);
      expect(p.solution.length).toBeGreaterThan(42);
      expect(p.prompt).not.toContain(p.solution);
    }
  }
});
it.each([unit2, unit3])(
  "uses the scheduled scope for Unit $unit without awarding lesson credit",
  async ({ unit, periods }) => {
    const day = periods.find((p) => p.dayType === "ap_task_model")!;
    expect(day.period).toBe(46);
    const scope = unit === 2 ? "2.1–2.15" : "3.1–3.12";
    expect(day.nonInstructionArtifact?.cedScope).toBe(scope);
    expect(day).not.toHaveProperty("problemFamily");
    for (const view of ["questions", "key"]) {
      const { container, unmount } = render(await page(String(unit), view));
      const sheet = container.querySelector("article")!;
      expect(sheet).toHaveTextContent("Day 46");
      expect(sheet).toHaveTextContent(scope);
      expect(sheet).not.toHaveTextContent("85%");
      expect(sheet.querySelectorAll("form,input,textarea")).toHaveLength(0);
      for (const t of tasks) {
        expect(sheet.textContent?.includes(t.context)).toBe(t.unit === unit);
        for (const p of t.parts) {
          expect(sheet.textContent?.includes(p.prompt)).toBe(t.unit === unit);
          expect(sheet.textContent?.includes(p.solution)).toBe(t.unit === unit && view === "key");
          expect(
            sheet.textContent?.includes(p.criteria.replace(/1 point for /gi, "Check for ")),
          ).toBe(t.unit === unit && view === "key");
        }
      }
      unmount();
    }
  },
);
