import { requireStudentSessionClaims } from "@/lib/auth/server";
import { PracticeTestPage } from "@/components/student/PracticeTestPage";
import { loadPracticeUnits } from "@/lib/practice-tests/units";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PracticeTestUnitPage({
  params,
}: {
  params: Promise<{ unitNumber: string }>;
}) {
  const { unitNumber } = await params;
  if (!/^[1-8]$/.test(unitNumber)) notFound();
  const claims = await requireStudentSessionClaims(`/student/study/practice-tests/${unitNumber}`);
  const units = await loadPracticeUnits(claims.sub);
  const unit = units.find((item) => item.unitNumber === Number(unitNumber));
  if (!unit) notFound();
  return <PracticeTestPage key={unitNumber} unitConfig={unit} />;
}

export async function generateMetadata({ params }: { params: Promise<{ unitNumber: string }> }) {
  const { unitNumber } = await params;
  return { title: "Unit " + Number(unitNumber) + " practice test" };
}
