import { enrolledCourses } from "@/lib/courses/catalog";
import { TeacherNavigation } from "@/components/teacher/TeacherNavigation";
import { requireTeacherSessionClaims } from "@/lib/auth/server";

/**
 * Wraps all teacher routes with session-based access control, redirecting
 * unauthenticated users to the login page.
 *
 * @returns {JSX.Element} The rendered TeacherLayout JSX wrapping its children.
 */
export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const claims = await requireTeacherSessionClaims("/auth/login", "/student/dashboard");
  return (
    <div className="min-w-0 px-4 sm:px-6 print:px-0">
      <TeacherNavigation courses={await enrolledCourses(claims.sub)} />
      {children}
    </div>
  );
}
