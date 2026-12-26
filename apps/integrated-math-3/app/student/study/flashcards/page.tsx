import { requireStudentSessionClaims } from "@/lib/auth/server";
import { FlashcardsPageClient } from "./FlashcardsPageClient";
import { GLOSSARY, getAllGlossaryModules } from "@/lib/study/glossary";

export default async function FlashcardsPage() {
  await requireStudentSessionClaims("/student/study/flashcards");

  return <FlashcardsPageClient allTerms={GLOSSARY} moduleNumbers={getAllGlossaryModules()} />;
}
