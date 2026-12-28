import Link from "next/link";
import { coursePath } from "@/lib/courses/paths";
import type { CourseEntry } from "@/lib/courses/registry";
import { rosterHref, type RosterFilter } from "./TeacherRosterFilter";

/** Shows setup in order until a student has an assigned lesson. */
export function FirstSteps({
  course,
  filter = {},
  hasClass = false,
  hasStudents = false,
}: {
  course?: CourseEntry;
  filter?: RosterFilter;
  hasClass?: boolean;
  hasStudents?: boolean;
}) {
  const unit = course?.unitLabel.toLowerCase() ?? "module";
  const { classId } = filter;
  const steps = [
    {
      title: "Create a class",
      href: "/teacher/classes",
      done: hasClass,
      text: "Enter the class name, the course and the academic year.",
    },
    {
      title: "Add students",
      href: hasClass && rosterHref("/teacher/classes", filter),
      done: hasStudents,
      text: "Create an account for each student. Give each student their own username and password.",
    },
    {
      title: "Set the class start",
      href:
        hasClass &&
        course &&
        rosterHref(coursePath("teacher", course.courseKey, "class-start"), { classId }),
      done: false,
      text: `Select the first ${unit} for this class. Earlier ${unit}s do not count as missing work.`,
    },
    {
      title: `Assign ${unit === "unit" ? "a unit" : "a module"}`,
      href:
        hasClass &&
        course &&
        rosterHref(coursePath("teacher", course.courseKey, "lessons"), { classId }),
      done: false,
      text: `Start with the ${unit} that your class studies now. Select Preview to read a lesson first.`,
    },
    {
      title: "View results",
      href: hasClass && rosterHref("/teacher/gradebook", filter),
      done: false,
      text: "Open Lesson progress after students start work. Use this dashboard to find answers to review and students who need help.",
    },
  ];
  return (
    <section aria-label="First steps" className="card-workbook space-y-3 p-5">
      <h2 className="text-xl font-semibold">First steps</h2>
      <ol className="list-decimal space-y-3 pl-6">
        {steps.map(({ title, href, done, text }) => (
          <li key={title}>
            {href ? (
              <Link className="font-semibold text-primary underline" href={href}>
                {title}
              </Link>
            ) : (
              <span className="font-semibold">{title}</span>
            )}
            {done && <span className="ml-2 text-sm">Done</span>}
            <p className="text-sm">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
