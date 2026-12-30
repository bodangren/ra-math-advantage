import Link from "next/link";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
export default async function Page() {
  await requireTeacherSessionClaims("/teacher/course-overview/backward-design");
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <Link href="/teacher" className="mb-4 block text-sm underline">
        Teacher dashboard
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">Backward design</h1>
      <p className="mt-6">
        Define what a student must be able to do. Select the evidence that will demonstrate that
        skill. Plan instruction and practice that prepare the student to produce that evidence. Use
        the same criteria for feedback and final assessment.
      </p>
    </div>
  );
}

export const metadata = { title: "Backward design" };
