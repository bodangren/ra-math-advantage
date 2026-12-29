import { existsSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { IntegratedLesson } from "@/components/courses/IntegratedLesson";
import { lessons as im1 } from "@/convex/seed/im1/catalog";
import { lessons as im2 } from "@/convex/seed/im2/catalog";
import first from "@/curriculum/im1/lesson-practice.json";
import second from "@/curriculum/im2/independent-paper.json";
import questions from "@/curriculum/im2/questions.json";
import reviews from "@/curriculum/im2/checkpoint-review.json";
import { checkpoint, reviewFor, type IntegratedKey } from "@/lib/courses/checkpoints";
import { worksheetPath } from "@/lib/courses/im2/student-directions";

const get = vi.hoisted(() => vi.fn());
vi.mock("@/lib/convex/server", () => ({
  internal: { integrated: { getLesson: "lesson" } },
  fetchInternalQuery: get,
}));

it("keeps the shape unknown and separates the model lines from real purchases", () => {
  const shape = first["module-11-lesson-3"].paper;
  expect(shape.prompt).toMatch(/identify the quadrilateral/i);
  expect(shape.prompt).not.toMatch(/rectangle/i);
  expect(shape.solution).toContain("rectangle");
  const purchases = first["module-4-lesson-1"].paper;
  expect(purchases.prompt).toMatch(/whole/i);
  for (const point of ["(0, 9)", "(4, 6)", "(8, 3)", "(12, 0)"]) {
    expect(purchases.solution).toContain(point);
  }
  const posters = first["module-7-lesson-1"].paper;
  expect(posters.prompt).toMatch(/whole/i);
  expect(posters.solution).toMatch(/whole.*poster/i);
  expect(posters.solution).toContain("(4, 8)");
});

it.each(["im1", "im2"] as const)(
  "includes each paper problem once and selects each %s checkpoint review",
  (course) => {
    const lessons = course === "im1" ? im1 : im2;
    const papers = course === "im1" ? first : second;
    expect(lessons.map((l) => l.slug).sort()).toEqual(Object.keys(papers).sort());
    let selected = 0;
    for (const { slug, phases, unitNumber, orderIndex } of lessons) {
      const one = first[slug as keyof typeof first];
      const paper = course === "im1" ? one.paper : second[slug as keyof typeof second];
      const guide = course === "im1" ? one.review : reviews[slug as keyof typeof reviews];
      const sections = phases.flatMap((p) => p.sections);
      const text = sections.join("\n");
      expect(
        sections.filter((s) => s.includes(paper.prompt)),
        slug,
      ).toHaveLength(1);
      for (const key of [paper.solution, paper.criteria, guide.teacher])
        expect(text, slug).not.toContain(key);
      if (course === "im2")
        expect(existsSync("public" + worksheetPath(unitNumber, orderIndex))).toBe(true);
      const general = reviewFor(course, slug, "-999999");
      expect(general).toHaveProperty("kind", "general");
      expect(general.step.prompt).toBe(guide.step.prompt);
      expect(general.retry.prompt).toBe(guide.retry.prompt);
      for (const [kind, branch] of Object.entries(guide)) {
        if (typeof branch !== "object" || !("wrong" in branch)) continue;
        selected++;
        expect(reviewFor(course, slug, String(branch.wrong)).step.prompt).toBe(branch.prompt);
        expect(reviewFor(course, slug, String(branch.wrong))).toHaveProperty("kind", kind);
        if ("alsoWrong" in branch)
          expect(reviewFor(course, slug, String(branch.alsoWrong)).step.prompt).toBe(branch.prompt);
      }
    }
    expect(selected).toBe(course === "im1" ? 93 : 104);
  },
);

async function show(courseKey: IntegratedKey, lessonSlug: string, teacher: boolean) {
  const lesson = (courseKey === "im1" ? im1 : im2).find((l) => l.slug === lessonSlug)!;
  const phase = lesson.phases.find((p) => p.phaseType === "independent_practice");
  get.mockResolvedValueOnce({
    title: lesson.title,
    unit: lesson.unitNumber,
    number: lesson.orderIndex,
    state: {
      ordinal: 1,
      stage: "step",
      prompt: "Another question",
      feedback: "Previous feedback",
      lastAnswer: "987654",
    },
    phases: [{ ...phase, phaseNumber: 1, complete: false }],
    standards: [],
    canSave: !teacher,
  });
  return render(
    await IntegratedLesson({ profileId: teacher ? "t" : "s", lessonSlug, courseKey, teacher }),
  );
}

it.each([
  ["im1", "module-14-lesson-3"],
  ["im2", "module-1-lesson-1"],
] as const)(
  "prints the original %s paper task and checkpoint without earlier responses or keys",
  async (course, slug) => {
    const paper =
      course === "im1" ? first["module-14-lesson-3"].paper : second["module-1-lesson-1"];
    const prompt = checkpoint(course, slug).prompt;
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    try {
      for (const teacher of [true, false]) {
        const { container, unmount } = await show(course, slug, teacher);
        const sheet = container.querySelector('[aria-label="Practice sheet"]');
        expect(sheet).toHaveClass("hidden", "print:block");
        expect(sheet).toHaveTextContent(paper.prompt);
        expect(sheet).toHaveTextContent(prompt);
        if (course === "im1")
          expect(sheet).toHaveTextContent(first["module-14-lesson-3"].construction.prompt);
        expect(sheet).not.toHaveTextContent(
          /Previous feedback|987654|Another question|Teacher key/,
        );
        expect(sheet).not.toHaveTextContent(paper.solution);
        expect(sheet).not.toHaveTextContent(paper.criteria);
        expect(container.querySelector("#lesson-work")).toHaveClass("print:hidden");
        expect(container.textContent?.includes(paper.solution)).toBe(teacher);
        if (course === "im2") {
          const guide = reviews["module-1-lesson-1"];
          for (const answer of [
            guide.specific.explanation,
            guide.equation.explanation,
            guide.retry.explanation,
            questions["module-1-lesson-1"].explanation,
          ]) {
            expect(container.textContent?.includes(answer)).toBe(teacher);
            expect(sheet).not.toHaveTextContent(answer);
          }
        }
        fireEvent.click(screen.getByRole("button", { name: "Print practice sheet" }));
        unmount();
      }
      expect(print).toHaveBeenCalledTimes(2);
    } finally {
      print.mockRestore();
    }
  },
);
it("offers no practice sheet for an unassigned IM2 lesson", async () => {
  get.mockResolvedValueOnce({ unassigned: true });
  const { container } = render(
    await IntegratedLesson({
      profileId: "s",
      lessonSlug: "module-1-lesson-1",
      courseKey: "im2",
      teacher: false,
    }),
  );
  expect(container.querySelector('[aria-label="Practice sheet"]')).toBeNull();
  expect(container.textContent).not.toContain(second["module-1-lesson-1"].prompt);
});

it("keeps Problem 48 in IM2 Lesson 12.7 linked to the course worksheet after import", async () => {
  await show("im2", "module-12-lesson-7", false);
  const link = screen.getByRole("link", { name: "Original worked solution in the worksheet" });
  expect(link).toHaveAttribute("href", worksheetPath(12, 7));
});
