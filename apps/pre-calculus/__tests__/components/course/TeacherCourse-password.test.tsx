import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { TeacherCourse } from "@/components/course/TeacherCourse";

it("sends only the selected student and active class after confirmation", async () => {
  const fetchReset = vi.fn().mockResolvedValue(new Response(null, { status: 403 }));
  vi.stubGlobal("fetch", fetchReset);
  try {
    render(
      <TeacherCourse
        topic11Candidates={[]}
        data={{
          classes: [
            { _id: "class", name: "Morning" },
            { _id: "previous", name: "Evening" },
          ],
          enrollments: [
            {
              _id: "former",
              classId: "previous",
              studentId: "student",
              status: "withdrawn",
              enrolledAt: 1,
            },
            {
              _id: "current",
              classId: "class",
              studentId: "student",
              status: "active",
              enrolledAt: 2,
            },
            {
              _id: "left",
              classId: "class",
              studentId: "other",
              status: "withdrawn",
              enrolledAt: 1,
            },
          ],
          students: ["student", "other"].map((id) => ({
            id,
            name: id,
            username: id + "-account",
            competencies: [],
            submissions: [],
          })),
          lessons: [],
          assignments: [],
          standards: [],
        }}
      />,
    );
    fireEvent.click(screen.getByText("student (student-account)"));
    expect(screen.queryByText("other (other-account)")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reset password for other-account" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reset password for student-account" }));
    expect(fetchReset).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirm reset" }));
    expect(fetchReset).toHaveBeenCalledWith(
      "/api/teacher/reset-password",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ studentId: "student", classId: "class" }),
      }),
    );
    await screen.findByText(/Could not confirm the reset/);
  } finally {
    vi.unstubAllGlobals();
  }
});
