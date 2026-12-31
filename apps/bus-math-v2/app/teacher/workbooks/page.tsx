import Link from "next/link";
import { redirect } from "next/navigation";
import type { Id } from "@/convex/_generated/dataModel";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { PendingWorkbookReview } from "./PendingWorkbookReview";

export default async function PendingWorkbooksPage({
  searchParams,
}: {
  searchParams: Promise<{ attempt?: string; after?: string; before?: string }>;
}) {
  const claims = await requireTeacherSessionClaims("/teacher/workbooks");
  const { attempt, after, before } = await searchParams;
  const base = "/teacher/workbooks";
  const page = new URLSearchParams();
  if (typeof after === "string") page.set("after", after);
  if (typeof before === "string") page.set("before", before);
  const queue = await fetchInternalQuery(internal.activities.pendingWorkbooks, {
    teacherId: claims.sub as Id<"profiles">,
    attemptId: typeof attempt === "string" ? attempt : undefined,
    after: page.get("after") ?? undefined,
    before: page.get("before") ?? undefined,
  });
  if (!queue) redirect("/auth/login");
  const { items, selected, hasMore, hasPrevious } = queue;
  if (!selected && (attempt || page.size))
    redirect(items.length && page.size ? base + "?" + page : base);
  return (
    <div className="container mx-auto space-y-6 px-4 py-10">
      <Link className="text-sm underline" href="/teacher">
        Teacher dashboard
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">Pending workbooks</h1>
      {selected ? (
        <div className="grid gap-6 [overflow-wrap:anywhere] lg:grid-cols-[18rem_minmax(0,1fr)]">
          <nav className="space-y-2" aria-label="Pending attempts">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              {hasPrevious && items.length > 0 && (
                <Link
                  href={base + "?before=" + encodeURIComponent(items[0].attemptId)}
                  prefetch={false}
                  className="underline"
                >
                  Previous attempts
                </Link>
              )}
              {hasMore && items.length > 0 && (
                <Link
                  href={base + "?after=" + encodeURIComponent(items[items.length - 1].attemptId)}
                  prefetch={false}
                  className="underline"
                >
                  Next attempts
                </Link>
              )}
            </div>
            {items.map((item) => (
              <Link
                key={item.attemptId}
                href={`${base}?${page.size ? page + "&" : ""}attempt=${encodeURIComponent(item.attemptId)}#review`}
                prefetch={false}
                aria-current={item.attemptId === selected.attemptId ? "page" : undefined}
                className="block rounded-md border p-3 text-sm hover:bg-muted aria-[current=page]:border-primary aria-[current=page]:bg-muted"
              >
                <strong className="block">{item.studentName}</strong>
                {item.activityTitle} · Attempt {item.attemptNumber}
              </Link>
            ))}
          </nav>
          <div className="min-w-0 space-y-4">
            <h2
              id="review"
              tabIndex={-1}
              className="rounded-md text-lg font-semibold focus-visible:outline-offset-4"
            >
              {selected.studentName} · {selected.activityTitle} · Attempt {selected.attemptNumber}
            </h2>
            <PendingWorkbookReview
              key={selected.attemptId}
              evidence={selected}
              manual={process.env.BM2_WORKBOOK_PROVIDER !== "openrouter"}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p>No workbooks need review.</p>
          <p>
            <Link href="/teacher/gradebook" className="underline">
              Open the gradebook
            </Link>{" "}
            to correct a grade or record a capstone defense.
          </p>
        </div>
      )}
    </div>
  );
}

export const metadata = { title: "Workbook review" };
