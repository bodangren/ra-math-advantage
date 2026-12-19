import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import TeacherDashboard from "@/app/teacher/dashboard/page";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery } from "@/lib/convex/server";

vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: { activities: { getTeacherTranslationExposureCandidates: "candidates" } },
}));

it("previews the three lesson prompts before any Guided submissions exist", async () => {
  vi.mocked(requireTeacherSessionClaims).mockResolvedValue({ sub: "teacher" } as never);
  vi.mocked(fetchInternalQuery).mockResolvedValue([]);
  render(await TeacherDashboard());

  const summary = screen.getByText("Preview Lesson 1.1 practice");
  const details = summary.closest("details")!;
  expect(summary.tagName).toBe("SUMMARY");
  expect(details).not.toHaveAttribute("open");
  const preview = within(details);
  expect(preview.getByText("Skill review · draft")).toBeInTheDocument();
  expect(preview.getByText("Practice review · draft")).toBeInTheDocument();
  for (const [mode, phrase] of [
    ["Worked", "the sum of 16 and 17, divided by 12"],
    ["Guided", "the sum of 9 and 11, divided by 10"],
    ["Independent", "the product of 17 and the difference between 25 and 7"],
  ]) {
    const item = preview.getByText(mode).closest("li")!;
    expect(item).toHaveTextContent(`Write a numerical expression for “${phrase}”`);
  }
  expect(details).toHaveTextContent(/group/i);
  expect(details).toHaveTextContent(/new expression/i);
  expect(details.textContent).not.toMatch(/\{\{blank|16\s*\+\s*17|25\s*[-−]\s*7/);
  expect(screen.getByText("No Guided submissions are ready for review.")).toBeInTheDocument();
});

it("checks teacher access before loading the dashboard", async () => {
  vi.mocked(fetchInternalQuery).mockClear();
  vi.mocked(requireTeacherSessionClaims).mockRejectedValue(new Error("Teacher access required"));
  await expect(TeacherDashboard()).rejects.toThrow("Teacher access required");
  expect(requireTeacherSessionClaims).toHaveBeenCalledWith("/teacher/dashboard");
  expect(fetchInternalQuery).not.toHaveBeenCalled();
});
