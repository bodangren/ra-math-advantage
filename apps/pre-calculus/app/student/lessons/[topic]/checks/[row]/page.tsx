import { PolynomialGraph } from "@math-platform/app-shell/components";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TransferPractice } from "@/components/student/TransferPractice";
import type { TransferTask } from "@/lib/practice/transfer-question";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export default async function TransferPage({
  params,
}: {
  params: Promise<{ topic: string; row: string }>;
}) {
  const { topic, row } = await params;
  if (
    !/^[1-4]\.[1-9]\d?$/.test(topic) ||
    !/^[1-9]\d*$/.test(row) ||
    !Number.isSafeInteger(Number(row))
  )
    notFound();
  const claims = await requireStudentSessionClaims(`/student/lessons/${topic}/checks/${row}`);
  const result: TransferTask | null = await fetchInternalQuery(
    internal.course.getTransferPractice,
    {
      learnerId: claims.sub,
      row: Number(row),
    },
  );
  if (!result || result.topic !== topic) notFound();
  const { curve, previousCurve, ...task } = result;
  return (
    <div className="mx-auto max-w-2xl p-5">
      <Link className="underline" href={`/student/lessons/${topic}#independent-checks`}>
        Return to Topic {topic}
      </Link>
      <h1 className="mt-5">{task.title}</h1>
      <TransferPractice
        key={task.nodeId + ":" + task.attempt}
        task={task}
        previousGraph={previousCurve && <PolynomialGraph graph={previousCurve} />}
      >
        {curve && <PolynomialGraph graph={curve} />}
      </TransferPractice>
    </div>
  );
}
