/// <reference types="vite/client" />
import { render, screen, within } from "@testing-library/react";
import { getFunctionName } from "convex/server";
import { expect, it, vi } from "vitest";
import CurriculumPage from "@/app/curriculum/[course]/page";
import { getCurriculum, listActiveCourses } from "@/convex/public";
import { seedPrecalc } from "@/convex/seed/precalc/index";
import topicIndex from "@/curriculum/precalc/source/college-board/ced-topic-index.json";
import { createHarness } from "../../convex/precalc/lesson-seed-harness";

const fetchQuery = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ getServerSessionClaims: async () => null }));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchQuery,
}));

const seeds = import.meta.glob<Record<string, object>>("../../../convex/seed/precalc/*.ts", {
  eager: true,
});

it("links all 58 published AP topics in the four public curriculum units", async () => {
  const { db, rows } = createHarness();
  const runMutation = async (ref: Parameters<typeof getFunctionName>[0]) => {
    const [path, name] = getFunctionName(ref).split(":");
    return Reflect.get(seeds["../../../convex/" + path + ".ts"][name], "_handler")({ db }, {});
  };
  await Reflect.get(seedPrecalc, "_handler")({ runMutation }, {});

  fetchQuery.mockImplementation((ref, args) => {
    const name = getFunctionName(ref);
    if (name === "public:listActiveCourses")
      return Reflect.get(listActiveCourses, "_handler")({ db }, args);
    expect(name).toBe("public:getCurriculum");
    expect(args).toEqual({ courseKey: "precalc" });
    return Reflect.get(getCurriculum, "_handler")({ db }, args);
  });
  render(await CurriculumPage({ params: Promise.resolve({ course: "precalc" }) }));

  const units = screen.getAllByRole("article");
  expect(units).toHaveLength(4);
  expect(screen.getAllByRole("link", { name: /^Lesson / })).toHaveLength(58);
  for (const [index, unit] of topicIndex.units.entries()) {
    const links = within(units[index]).getAllByRole("link");
    expect(links).toHaveLength(unit.topics.length);
    for (const [i, topic] of unit.topics.entries()) {
      const lesson = rows.lessons.find((row) => `${row.unitNumber}.${row.orderIndex}` === topic.id);
      expect(lesson).toMatchObject({ courseKey: "precalc", title: topic.title });
      expect(lesson?.slug).toMatch(new RegExp("^" + topic.id.replace(".", "-") + "-"));
      // The source title identifies the topic. The published edition can have a longer title.
      const edition = rows.lesson_versions.find(
        (row) => row.lessonId === lesson?._id && row.status === "published",
      );
      expect(edition).toBeDefined();
      expect(links[i]).toHaveAccessibleName(`Lesson ${topic.id} ${edition?.title ?? topic.title}`);
      expect(links[i]).toHaveAttribute("href", `/student/precalc/lesson/${lesson?.slug}`);
      expect(links[i]).toHaveClass("underline");
    }
  }
  expect(screen.getByText("Sign in to open published lessons.")).toBeVisible();
  expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/auth/login");
});
