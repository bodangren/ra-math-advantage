import { PolynomialGraph } from "@math-platform/app-shell/components";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TransferPractice } from "@/components/student/TransferPractice";
import { needsTangentPractice } from "@/lib/practice/tangent-recovery";
import type { TransferTask } from "@/lib/practice/transfer-question";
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
  const fromGraph = topic === "3.2" && row === "942" && (await searchParams)?.from === "919";
  const claims = await requireStudentSessionClaims(
    `/student/lessons/${topic}/checks/${row}${fromGraph ? "?from=919" : ""}`,
  );
  const read = (id: number): Promise<TransferTask | null> =>
    fetchInternalQuery(internal.course.getTransferPractice, { learnerId: claims.sub, row: id });
  const result = await read(Number(row));
  if (!result || result.topic !== topic) notFound();
  // Optional practice must not block the current question if the other topic is unavailable.
  let tangentLink: "practice" | "return" | undefined;
  if (topic === "3.8" && row === "919" && result.row === 919) {
    const earlier = await read(942).catch(() => null);
    if (earlier?.topic === "3.2" && earlier.row === 942) tangentLink = "practice";
  } else if (fromGraph && result.row === 942) {
    const graph = await read(919).catch(() => null);
    if (graph?.topic === "3.8" && graph.row === 919 && needsTangentPractice(graph.last))
      tangentLink = "return";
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
        tangentLink={tangentLink}
        previousGraph={previousCurve && <PolynomialGraph graph={previousCurve} />}
      >
        {curve && <PolynomialGraph graph={curve} />}
      </TransferPractice>
    </div>
  );
}
