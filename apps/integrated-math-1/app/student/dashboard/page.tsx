import Link from "next/link";
import { requireStudentSessionClaims } from "@/lib/auth/server";

export default async function StudentDashboard() {
  await requireStudentSessionClaims("/student/dashboard");
  return (
    <section className="max-w-3xl mx-auto px-6 py-16">
      <p className="text-secondary-text mb-2">Integrated Math 1</p>
      <h1 className="text-primary-text font-display text-3xl font-bold">Student dashboard</h1>
      <div className="my-8 rounded-panel border border-subtle bg-surface p-6">
        <h2 className="text-2xl font-display font-semibold mb-3">Daily practice</h2>
        <p className="text-secondary-text mb-6">
          Open your practice session to see the activities available today. If you need help, review
          the steps and try the question again.
        </p>
        <Link href="/student/practice" className="btn-primary">
          Open daily practice
        </Link>
      </div>
      <Link href="/curriculum" className="btn-secondary">
        View curriculum
      </Link>
    </section>
  );
}
