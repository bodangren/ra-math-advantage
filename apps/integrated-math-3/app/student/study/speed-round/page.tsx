import { requireStudentSessionClaims } from "@/lib/auth/server";
import { SpeedRoundPageClient } from "./SpeedRoundPageClient";
import { getAllGlossaryModules, GLOSSARY } from "@/lib/study/glossary";

export default async function SpeedRoundPage() {
  await requireStudentSessionClaims("/student/study/speed-round");

  return <SpeedRoundPageClient allTerms={GLOSSARY} moduleNumbers={getAllGlossaryModules()} />;
}
