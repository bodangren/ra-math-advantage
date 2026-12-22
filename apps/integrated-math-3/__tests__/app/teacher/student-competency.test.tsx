import { fireEvent, render, screen, within } from "@testing-library/react";
import checks from "../../../curriculum/standard-checks.json";
import credit from "../../../curriculum/skill-graph/im3-independent-practice-credit.json";
import { beforeEach, expect, it, vi } from "vitest";
import TeacherStudentCompetencyPage from "@/app/teacher/students/[studentId]/competency/page";

const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "teacher" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { teacher: { getTeacherStudentCompetencyDetail: "detail" } },
}));

function page(cursor: string | string[]) {
  return TeacherStudentCompetencyPage({
    params: Promise.resolve({ studentId: "learner" }),
    searchParams: Promise.resolve({ cursor }),
  });
}
beforeEach(() => query.mockReset().mockResolvedValue({ history: [], competencies: [] }));
const student = { userId: "teacher", studentId: "learner" };
it("uses the authenticated teacher and an opaque cursor", async () => {
  await page("next+page=");
  expect(query).toHaveBeenCalledWith("detail", { ...student, cursor: "next+page=" });
});
it("discards ambiguous cursors", async () => {
  await page(["first", "second"]);
  expect(query).toHaveBeenCalledWith("detail", student);
});
it("recovers from a stale page and preserves other errors", async () => {
  query.mockRejectedValueOnce(new Error("InvalidCursor"));
  await page("old");
  expect(query).toHaveBeenCalledTimes(2);
  expect(query).toHaveBeenLastCalledWith("detail", student);
  query.mockRejectedValueOnce(new Error("unavailable"));
  await expect(page("old")).rejects.toThrow("unavailable");
});

it("offers all 41 standard checks without a prior score or any teacher answers", async () => {
  query.mockResolvedValue({
    ...student,
    displayName: "Learner",
    username: "learner",
    history: [],
    competencies: [],
  });
  render(await page("private+cursor"));
  const select = screen.getByLabelText("Common Core standard");
  expect(within(select).getAllByRole("option")).toHaveLength(42);
  for (const [code, item] of Object.entries(checks)) {
    fireEvent.change(select, { target: { value: code } });
    expect(screen.getByText(item.title)).toBeVisible();
    expect(screen.getByText(/Missing work does not show a weakness/)).toBeVisible();
    for (const [form, text] of [
      ["entry", "Direct entry"],
      ["return", "Return after help"],
      ["confirmation", "Independent confirmation"],
    ]) {
      const link = screen.getByRole("link", { name: text });
      expect(link).toHaveAttribute(
        "href",
        "/teacher/assessments?standard=" + code + "&form=" + form,
      );
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link).toHaveAttribute("target", "_blank");
    }
    expect(document.body.innerHTML).not.toContain(item.entry.solution);
    expect(screen.queryByLabelText("Common Core evidence text")).toBeNull();
  }
});

it("offers exact matches for linked assignment standards and preserves out-of-course evidence", async () => {
  const links = [
    ...new Map(
      Object.values(credit.standards)
        .flat()
        .map((link) => [link.code, link]),
    ).values(),
  ];
  query.mockResolvedValue({
    ...student,
    displayName: "Learner",
    username: "learner",
    competencies: [],
    history: [
      {
        lesson: "2.4",
        example: 2,
        attempt: 1,
        at: Date.UTC(2026, 11, 18),
        score: 7,
        maxScore: 8,
        skill: "Divide",
        standards: links,
      },
    ],
  });
  render(await page("first"));
  const select = screen.getByLabelText("Common Core standard");
  expect(links).toHaveLength(66);
  let matched = 0;
  for (const { code } of links) {
    fireEvent.change(select, { target: { value: code } });
    const entry = screen.queryByRole("link", { name: "Direct entry" });
    if (Object.hasOwn(checks, code)) {
      matched++;
      expect(entry).toHaveAttribute(
        "href",
        "/teacher/assessments?standard=" + code + "&form=entry",
      );
    } else {
      expect(entry).toBeNull();
      expect(screen.getByText(/No IM3 standard check for this code/)).toBeVisible();
    }
    const rows = screen
      .getByLabelText<HTMLTextAreaElement>("Common Core evidence text")
      .value.split("\n");
    expect(rows.map((row) => row.split("\t")[6])).toEqual([code]);
  }
  expect(matched).toBe(29);
});
