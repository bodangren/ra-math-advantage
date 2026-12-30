import { requireStudentSessionClaims } from "@/lib/auth/server";
import { ReviewSession } from "@/components/student/ReviewSession";

export const dynamic = "force-dynamic";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string }>;
}) {
  const { unit } = await searchParams;
  const selected = unit === undefined ? undefined : /^[1-8]$/.test(unit) ? Number(unit) : 0;
  await requireStudentSessionClaims(
    "/student/study/review" + (selected ? "?unit=" + selected : ""),
  );
  return <ReviewSession unit={selected} />;
}

export const metadata = { title: "Review" };
