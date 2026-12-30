import Link from "next/link";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
export default async function Page() {
  await requireTeacherSessionClaims("/teacher/course-overview/pbl-methodology");
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <Link href="/teacher" className="mb-4 block text-sm underline">
        Teacher dashboard
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">Project-based learning</h1>
      <p className="mt-6">
        Start with the business question. Teach the accounting and spreadsheet skills that the
        project needs. Ask students to submit their calculations and explain the result. Check the
        evidence before you approve the final workbook.
      </p>
    </div>
  );
}

export const metadata = { title: "Project-based learning" };
