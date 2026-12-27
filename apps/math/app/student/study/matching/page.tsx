import { requireStudentSessionClaims } from "@/lib/auth/server";
import { MatchingPageClient } from "./MatchingPageClient";
import { getAllGlossaryModules, GLOSSARY } from "@/lib/study/glossary";

export default async function MatchingPage() {
  await requireStudentSessionClaims("/student/study/matching");

  return <MatchingPageClient allTerms={GLOSSARY} moduleNumbers={getAllGlossaryModules()} />;
}
