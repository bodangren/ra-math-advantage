import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { it, expect } from "vitest";
import CurriculumPage from "@/app/curriculum/page";
import topicIndex from "@/curriculum/source/college-board/ced-topic-index.json";

it("links all 58 topics to the corresponding published lesson seeds in four units", () => {
  render(CurriculumPage());
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(4);
  const topics = topicIndex.units.flatMap((unit) => unit.topics);
  const links = screen.getAllByRole("link");
  expect(topics).toHaveLength(58);
  expect(links).toHaveLength(58);
  for (const [i, topic] of topics.entries()) {
    const [unit, number] = topic.id.split(".");
    const seed = readFileSync(
      resolve(__dirname, "../../convex/seed/seed_lesson_" + unit + "_" + number + ".ts"),
      "utf8",
    );
    expect(seed).toContain("unitNumber: " + unit + ",");
    expect(seed).toContain("orderIndex: " + number + ",");
    expect(seed).toContain('title: "' + topic.title + '"');
    expect(seed).toContain('status: "published"');
    expect(links[i]).toHaveAccessibleName(topic.id + " " + topic.title);
    expect(links[i]).toHaveAttribute("href", "/student/lessons/" + topic.id);
    expect(links[i]).toHaveClass("underline");
  }
  expect(screen.getByText("You need a student account to open published lessons.")).toBeVisible();
});
