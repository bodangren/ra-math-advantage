import Link from "next/link";
export default function ChooseAssignment() {
  return (
    <section className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-display mb-6">This lesson link is unavailable</h1>
      <p className="mb-4">Open My lessons. Choose your class and lesson.</p>
      <Link className="underline" href="/student/dashboard">
        My lessons
      </Link>
    </section>
  );
}
