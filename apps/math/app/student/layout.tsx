import { StudentSession } from "@/components/auth/AuthProvider";
import { requireStudentSessionClaims } from "@/lib/auth/server";

/**
 * Layout wrapper for all student routes that enforces authentication by
 * verifying session claims before rendering child pages.
 *
 * @returns {JSX.Element} The rendered StudentLayout JSX.
 */
export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { sub } = await requireStudentSessionClaims("/student/dashboard");
  return (
    <StudentSession key={sub} id={sub}>
      {children}
    </StudentSession>
  );
}
