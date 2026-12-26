import Link from "next/link";
import { capstoneSlug } from "@/lib/curriculum/capstone-calendar";
import { capstoneWeeks } from "@/lib/curriculum/capstone-weeks";
import { businessSkills } from "@/lib/learning-evidence/skill-progress";
import { studentLessonPhasePath } from "@/lib/student/navigation";

export function CapstoneReview({ week, teacher = false }: { week: number; teacher?: boolean }) {
  const current = capstoneWeeks[week - 1];
  if (!current) return null;
  return (
    <nav aria-label="Capstone review" className="mt-3 text-sm">
      {!teacher && week > 1 && (
        <Link
          href={studentLessonPhasePath(capstoneSlug(week - 1), 3)}
          className="inline-block min-h-11 py-3 text-primary underline underline-offset-4"
        >
          Open Week {week - 1} workbook
        </Link>
      )}
      <details>
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">
          {teacher ? "Class skills for this week" : "Individual skill practice"}
        </summary>
        <p>
          {teacher
            ? "Open a class report to check individual work from Semester 1."
            : "If time permits, use up to 5 extra minutes to practice a skill on your own."}{" "}
          Group work earns no mastery credit.
        </p>
        <ul className="mt-1">
          {current.skills.map((id) => {
            const skill = businessSkills.find((item) => item.id === id);
            if (!skill) return null;
            return (
              <li key={id}>
                <Link
                  className="inline-block min-h-11 py-3 text-primary underline underline-offset-4"
                  href={
                    (teacher ? "/teacher" : "/student") +
                    "/skills?unit=" +
                    skill.metadata.module +
                    "#" +
                    id
                  }
                >
                  {skill.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </details>
    </nav>
  );
}
