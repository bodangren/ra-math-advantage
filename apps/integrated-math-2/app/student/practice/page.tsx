import Link from "next/link";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { PerpendicularBisectorPilot } from "@/components/student/PerpendicularBisectorPilot";
import { TriangleOrderingPractice } from "@/components/student/TriangleOrderingPractice";
export default async function PracticePage() {
  const claims = await requireStudentSessionClaims("/student/practice");
  const items = await fetchInternalQuery(
    internal.activities.getApprovedPerpendicularBisectorPilot,
    { userId: claims.sub as Id<"profiles"> },
  );
  const triangles = await fetchInternalQuery(
    internal.activities.getApprovedTriangleOrderingPractice,
    { userId: claims.sub as Id<"profiles"> },
  );
  const independent =
    items === "complete" ? null : items.find((item) => item.mode === "independent_practice");
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link className="inline-flex min-h-11 items-center underline" href="/student/dashboard">
        Back to My lessons
      </Link>
      <h1 className="text-3xl font-display">Practice</h1>
      <section aria-labelledby="bisector-heading">
        <h2 id="bisector-heading" className="text-2xl font-display mb-3">
          Perpendicular bisector practice
        </h2>
        {items === "complete" ? (
          <p role="status">Practice complete.</p>
        ) : (
          <PerpendicularBisectorPilot
            key={JSON.stringify([
              claims.sub,
              independent?.activityId,
              independent?.attemptNumber,
              independent?.prompt,
              independent?.correctionPrompt,
              independent?.resume,
            ])}
            items={items}
          />
        )}
      </section>
      <section aria-labelledby="triangle-heading">
        <h2 id="triangle-heading" className="text-2xl font-display mb-3">
          Triangle ordering practice
        </h2>
        {triangles === "complete" ? (
          <p role="status">Practice complete.</p>
        ) : (
          <TriangleOrderingPractice items={triangles} />
        )}
      </section>
    </main>
  );
}
