import Link from "next/link";
import { requireAdminSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
export default async function CurriculumReview({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const claims = await requireAdminSessionClaims("/admin/curriculum");
  const { cursor } = await searchParams;
  const data = await fetchInternalQuery(internal.publication.listDrafts, {
    adminId: claims.sub as Id<"profiles">,
    ...(cursor ? { cursor } : {}),
  });
  const modules = Map.groupBy(data.drafts, (draft) => draft.unitNumber);
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-6">
      <h1 className="text-3xl font-display">Curriculum drafts</h1>
      <p>
        Review the lesson text, questions, and answers before publication. Published lessons become
        available for class assignments.
        {data.nextCursor || cursor ? " A module can continue on another page." : ""}
      </p>
      {data.drafts.length === 0 ? (
        <p>No drafts are available on this page.</p>
      ) : (
        [...modules]
          .sort(([a], [b]) => a - b)
          .map(([unit, drafts], index) => (
            <details key={unit} open={index === 0} className="card-surface px-4">
              <summary className="cursor-pointer py-3 text-xl font-display">Module {unit}</summary>
              <ul className="divide-y divide-border">
                {drafts.map((draft) => (
                  <li key={draft.id}>
                    <Link
                      className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 underline [overflow-wrap:anywhere]"
                      href={`/admin/curriculum/${draft.id}`}
                    >
                      <span>{draft.title}</span>
                      <span className="text-sm">Revision {draft.version}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))
      )}
      {data.nextCursor && (
        <Link
          className="underline"
          href={`/admin/curriculum?cursor=${encodeURIComponent(data.nextCursor)}`}
        >
          Next drafts
        </Link>
      )}
      <p>
        <Link className="underline" href="/teacher/dashboard">
          Return to my classes
        </Link>
      </p>
    </div>
  );
}
