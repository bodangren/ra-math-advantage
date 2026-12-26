import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { LearningSession } from "@/components/lesson/LearningSession";
import type { Id } from "@/convex/_generated/dataModel";
import lessons from "../../curriculum/lessons.json";

it.each([false, true])(
  "allows wide equations to scroll within Lesson 12.9 (completed %s)",
  (completed) => {
    const lesson = lessons.find((item) => item.slug === "module-12-lesson-9")!;
    const { title, phaseNumber, markdown } = lesson.phases[3];
    const { container } = render(
      <LearningSession
        userId="student"
        lesson={{
          id: "lesson" as Id<"lessons">,
          assignmentId: "assigned" as Id<"class_lessons">,
          className: "Period 4",
          title: lesson.title,
          slug: lesson.slug,
          standards: [],
          phases: [
            {
              id: "phase" as Id<"phase_versions">,
              number: phaseNumber,
              title,
              completed,
              unlocked: true,
              sections: [{ kind: "text", markdown }],
            },
          ],
        }}
      />,
    );
    const equations = container.querySelectorAll(".katex-display");
    expect(equations).toHaveLength(5);
    expect(container.firstElementChild).toHaveClass("[&_.katex-display]:overflow-x-auto");
  },
);
