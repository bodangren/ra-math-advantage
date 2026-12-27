import { PolynomialGraph } from "@math-platform/app-shell/components";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TransferPractice } from "@/components/student/TransferPractice";
import { needsEarlierPractice, type TransferTask } from "@/lib/practice/transfer-question";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export default async function TransferPage({
  params,
  searchParams,
}: {
  params: Promise<{ topic: string; row: string }>;
  searchParams?: Promise<{ from?: string | string[] }>;
}) {
  const { topic, row } = await params;
  if (
    !/^[1-4]\.[1-9]\d?$/.test(topic) ||
    !/^[1-9]\d*$/.test(row) ||
    !Number.isSafeInteger(Number(row))
  )
    notFound();
  const from = (await searchParams)?.from;
  let source: 760 | 919 | "3.13" | undefined;
  if (topic === "3.3" && row === "912" && from === "3.13") source = from;
  if (topic === "3.2" && row === "942" && from === "919") source = 919;
  if (topic === "1.5" && row === "753" && from === "760") source = 760;
  const claims = await requireStudentSessionClaims(
    `/student/lessons/${topic}/checks/${row}${source ? "?from=" + source : ""}`,
  );
  const read = (id: number): Promise<TransferTask | null> =>
    fetchInternalQuery(internal.course.getTransferPractice, { learnerId: claims.sub, row: id });
  const result = await read(Number(row));
  if (!result || result.topic !== topic) notFound();
  // An unavailable optional check must not block the current question.
  let relatedRow: 753 | 760 | 919 | 942 | undefined;
  let returnToPolar = false;
  if (result.row === Number(row)) {
    const earlier =
      topic === "3.8" && result.row === 919
        ? 942
        : topic === "1.5" && result.row === 760
          ? 753
          : undefined;
    if (earlier) {
      const check = await read(earlier).catch(() => null);
      if (check?.row === earlier && check.topic === (earlier === 942 ? "3.2" : "1.5"))
        relatedRow = earlier;
    } else if (source === "3.13") {
      const polar = await fetchInternalQuery(internal.course.getLesson, {
        learnerId: claims.sub,
        unit: 3,
        topic: 13,
      }).catch(() => null);
      returnToPolar =
        polar?.topic === source &&
        polar.transferChecks?.some(
          (check: { row: number; sourceTopic?: string }) =>
            check.row === result.row && check.sourceTopic === topic,
        );
    } else if (source) {
      const target = await read(source).catch(() => null);
      if (
        target?.row === source &&
        target.topic === (source === 919 ? "3.8" : "1.5") &&
        needsEarlierPractice(source, target.last)
      )
        relatedRow = source;
    }
  }
  const { curve, previousCurve, ...task } = result;
  return (
    <div className="mx-auto max-w-2xl p-5">
      <Link className="underline" href={`/student/lessons/${topic}#independent-checks`}>
        Return to Topic {topic}
      </Link>
      <h1 className="mt-5">{task.title}</h1>
      <TransferPractice
        key={claims.sub + ":" + task.nodeId + ":" + task.attempt}
        lessonUser={claims.sub}
        task={task}
        relatedRow={relatedRow}
        returnToPolar={returnToPolar}
        previousGraph={previousCurve && <PolynomialGraph graph={previousCurve} />}
      >
        {curve && <PolynomialGraph graph={curve} />}
      </TransferPractice>
    </div>
  );
}
