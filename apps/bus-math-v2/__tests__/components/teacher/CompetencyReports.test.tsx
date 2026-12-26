import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import CompetencyHeatmapClient from "@/app/teacher/competency/CompetencyHeatmapClient";
import ClassPage from "@/app/teacher/competency/page";
import StudentPage from "@/app/teacher/students/[studentId]/competency/page";
import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import { fetchInternalQuery } from "@/lib/convex/server";
import {
  assembleCompetencyHeatmapRows,
  assembleStudentCompetencyDetail,
  standardHeading,
} from "@/lib/teacher/competency-heatmap";

vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "teacher" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: {
    teacher: {
      getTeacherStudentCompetencyDetail: "detail",
      getTeacherCompetencyHeatmapData: "class",
    },
  },
}));

const student = { id: "s1", username: "ann", displayName: "Ann" };
const students = [{ id: "s2", username: "bo", displayName: "Bo" }, student];
const standards = ["ACC-1.3", "CAP-9.1", "ACC-2.1", "ACC-1.4"].map((code) => ({
  code,
  id: code,
  description: code,
  studentFriendlyDescription: null,
  category: "Curriculum",
  isActive: true,
}));
const scores = [90, null, 0, 45].flatMap((masteryLevel, i) =>
  masteryLevel === null
    ? []
    : [
        {
          studentId: "s1",
          standardId: standards[i].id,
          masteryLevel,
          lastUpdated: 1,
          updatedBy: null,
          evidenceActivityId: null,
        },
      ],
);

it("groups named standards by unit and keeps student links accessible by keyboard", async () => {
  const user = userEvent.setup();
  const data = assembleCompetencyHeatmapRows(students, standards, scores);
  render(<CompetencyHeatmapClient heatmapData={data} />);
  expect(screen.queryByRole("main")).toBeNull();
  expect(screen.getByRole("link", { name: /56 individual skills/i })).toHaveAttribute(
    "href",
    "/teacher/skills",
  );
  expect(screen.getByRole("list", { name: "Standard results" }).children).toHaveLength(4);
  expect(screen.queryByText("Curriculum")).toBeNull();
  const unit = within(screen.getByRole("table", { name: "Unit 1" }));
  expect(
    unit.getByRole("columnheader", { name: /Build a classified balance sheet.*ACC-1.3/ }),
  ).toBeVisible();
  expect(
    unit.getByRole("columnheader", {
      name: /Record both effects of a business transaction.*ACC-1.4/,
    }),
  ).toBeVisible();
  expect(unit.getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
    "90%",
    "45%",
    "No result",
    "No result",
  ]);
  const sort = unit.getByRole("button", { name: /sort by student name/i });
  sort.focus();
  await user.keyboard("{Enter}");
  await user.tab();
  const bo = unit.getByRole("link", { name: /Bo/ });
  expect(bo).toHaveFocus();
  expect(bo).toHaveAttribute("href", "/teacher/students/s2/competency");
  const capstone = screen.getByText("Capstone", { selector: "summary *" });
  expect(capstone.closest("details")).not.toHaveAttribute("open");
  await user.click(capstone);
  expect(screen.getByRole("table", { name: "Capstone" })).toBeVisible();
});

it("sorts the student's results across units and separates zero from missing evidence", async () => {
  const detail = assembleStudentCompetencyDetail(student, standards, scores, [], [], []);
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce(detail);
  render(await StudentPage({ params: Promise.resolve({ studentId: "s1" }) }));
  expect(screen.queryByRole("main")).toBeNull();
  expect(fetchInternalQuery).toHaveBeenCalledWith("detail", { userId: "teacher", studentId: "s1" });
  expect(screen.getByRole("link", { name: /56 individual skills/i })).toHaveAttribute(
    "href",
    "/teacher/skills?studentId=s1",
  );
  const table = within(screen.getByRole("table", { name: "Standard results" }));
  expect(table.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["0%", "45%", "90%"]);
  expect(table.getAllByRole("rowheader")[0]).toHaveTextContent("Record debit and credit effects");
  expect(
    screen.getByText("Capstone", { selector: "summary *" }).closest("details"),
  ).not.toHaveAttribute("open");
  expect(screen.queryByText("Unit 9")).toBeNull();
  expect(screen.queryByText("Curriculum")).toBeNull();
});

it("shows when the class has no standard results and keeps the titles available", async () => {
  const data = assembleCompetencyHeatmapRows(students, standards, []);
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce(data);
  const { container } = render(await ClassPage());
  expect(fetchInternalQuery).toHaveBeenCalledWith("class", { userId: "teacher" });
  expect(screen.getByText("No standard results yet.")).toBeVisible();
  expect(container.querySelectorAll("details:not([open])")).toHaveLength(3);
  expect(screen.queryByText("0%")).toBeNull();
});

it("names every published standard in its own unit, including projects and the capstone", () => {
  const { lessons } = buildPublishedCurriculumManifest();
  const codes = new Set<string>();
  for (const lesson of lessons) {
    for (const { code } of lesson.standards) {
      codes.add(code);
      const heading = standardHeading(code, code);
      expect(heading.title, code).not.toBe(code);
      expect(heading.unitNumber, code).toBe(lesson.unitNumber);
    }
  }
  expect(codes.size).toBe(85);
});

it("keeps an older standard with its published lesson when no score exists", async () => {
  const legacy = { ...standards[0], code: "OLD-1", description: "Review a loan" };
  const detail = assembleStudentCompetencyDetail(
    student,
    [legacy],
    [],
    [{ standardId: legacy.id, lessonVersionId: "v1", isPrimary: true }],
    [{ id: "v1", lessonId: "l1" }],
    [{ id: "l1", unitNumber: 7, title: "Loan schedules" }],
  );
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce(detail);
  render(await StudentPage({ params: Promise.resolve({ studentId: "s1" }) }));
  expect(screen.getByText("No standard results yet.")).toBeVisible();
  await userEvent.click(screen.getByText("Unit 7"));
  expect(screen.getByText("Review a loan")).toBeVisible();
  expect(screen.getByText("Loan schedules")).toBeVisible();
  expect(screen.queryByText("0%")).toBeNull();
});

it("distinguishes a missing roster from a missing standards list", () => {
  const { rerender } = render(
    <CompetencyHeatmapClient heatmapData={assembleCompetencyHeatmapRows([], standards, [])} />,
  );
  expect(screen.getByText("No students are assigned to you.")).toBeVisible();
  rerender(
    <CompetencyHeatmapClient heatmapData={assembleCompetencyHeatmapRows([student], [], [])} />,
  );
  expect(screen.getByText("No course standards are available.")).toBeVisible();
});
