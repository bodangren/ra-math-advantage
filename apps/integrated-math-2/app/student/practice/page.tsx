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
    <main className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-display mb-6">Perpendicular bisector practice</h1>
      {items === "complete" ? (
        <p role="status">Practice complete.</p>
      ) : (
        <PerpendicularBisectorPilot
          key={JSON.stringify([
            independent?.activityId,
            independent?.attemptNumber,
            independent?.prompt,
          ])}
          items={items}
        />
      )}
      <h1 className="text-3xl font-display my-6">Triangle ordering practice</h1>
      <TriangleOrderingPractice items={triangles} />
    </main>
  );
}
