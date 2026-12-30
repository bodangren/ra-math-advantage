import { requireStudentSessionClaims } from "@/lib/auth/server";
import { FlashcardPlayer } from "@/components/student/FlashcardPlayer";

export const dynamic = "force-dynamic";

export default async function FlashcardsPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string }>;
}) {
  const { unit } = await searchParams;
  const selected = unit === undefined ? undefined : /^[1-8]$/.test(unit) ? Number(unit) : 0;
  await requireStudentSessionClaims(
    "/student/study/flashcards" + (selected ? "?unit=" + selected : ""),
  );
  return <FlashcardPlayer unit={selected} />;
}

export const metadata = { title: "Flashcards" };
