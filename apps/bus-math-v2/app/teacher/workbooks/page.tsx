import Link from "next/link";
import { redirect } from "next/navigation";
import type { Id } from "@/convex/_generated/dataModel";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { PendingWorkbookReview } from "./PendingWorkbookReview";

export default async function PendingWorkbooksPage({
  searchParams,
}: {
  searchParams: Promise<{ attempt?: string }>;
}) {
  const claims = await requireTeacherSessionClaims("/teacher/workbooks");
  const { attempt } = await searchParams;
  const queue = await fetchInternalQuery(internal.activities.pendingWorkbooks, {
    teacherId: claims.sub as Id<"profiles">,
    attemptId: typeof attempt === "string" ? attempt : undefined,
  });
  if (!queue) redirect("/auth/login");
  const { items, selected, hasMore } = queue;
  if (attempt && !selected) redirect("/teacher/workbooks");
  return (
    <main className="container mx-auto space-y-6 px-4 py-10">
      <Link className="text-sm underline" href="/teacher">
        Teacher dashboard
      </Link>
      <h1 className="text-2xl font-semibold">Pending workbooks</h1>
      {selected ? (
        <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <nav className="space-y-2" aria-label="Pending attempts">
            {hasMore && (
              <p className="text-sm">
                The list shows the first {items.length} attempts. Save a grade to see the next
                attempt.
              </p>
            )}
            {items.map((item) => (
              <Link
                key={item.attemptId}
                href={`/teacher/workbooks?attempt=${item.attemptId}#review`}
                prefetch={false}
                aria-current={item.attemptId === selected.attemptId ? "page" : undefined}
                className="block rounded-md border p-3 text-sm hover:bg-muted aria-[current=page]:border-primary aria-[current=page]:bg-muted"
              >
                <strong className="block">{item.studentName}</strong>
                {item.activityTitle} · Attempt {item.attemptNumber}
              </Link>
            ))}
          </nav>
          <div className="min-w-0 space-y-4" id="review" tabIndex={-1}>
            <h2 className="text-lg font-semibold">
              {selected.studentName} · {selected.activityTitle} · Attempt {selected.attemptNumber}
            </h2>
            <PendingWorkbookReview key={selected.attemptId} evidence={selected} />
          </div>
        </div>
      ) : (
        <p>No workbooks need review.</p>
      )}
    </main>
  );
}
