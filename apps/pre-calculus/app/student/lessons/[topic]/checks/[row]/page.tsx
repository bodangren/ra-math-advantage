import { PolynomialGraph } from "@math-platform/app-shell/components";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TransferPractice } from "@/components/student/TransferPractice";
import { practiceReturn } from "@/lib/practice/dashboard-checks";
import { needsEarlierPractice } from "@/lib/practice/transfer-recovery";
import type { TransferTask } from "@/lib/practice/transfer-question";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

// Only these parts use the earlier method. A suggestion never changes either score.
const earlierPractice: Partial<
  Record<number, [topic: string, earlier: number, earlierTopic: string, parts: string[]]>
> = {
  760: ["1.5", 753, "1.5", ["lower", "upper"]],
  862: ["1.2", 859, "1.2", ["rate1", "rate2", "rate3", "rate4", "least"]],
  866: ["1.4", 853, "1.1", ["sign"]],
  867: ["1.4", 868, "1.4", ["coefficient"]],
  870: ["1.5", 776, "1.5", ["imaginary", "multiplicity"]],
  872: ["1.5", 753, "1.5", ["lower", "upper"]],
  878: ["1.7", 868, "1.4", ["a", "b", "c"]],
  880: ["1.8", 879, "1.8", ["first", "middle", "last"]],
  883: ["1.10", 818, "1.10", ["denominator"]],
  911: ["3.2", 942, "3.2", ["tangent", "axis"]],
  913: ["3.3", 911, "3.2", ["sine", "cosine", "tangent"]],
  919: ["3.8", 942, "3.2", ["slope", "axes"]],
  926: ["3.15", 860, "1.2", ["rate"]],
  929: ["4.3", 860, "1.2", ["horizontal", "vertical"]],
  940: ["4.13", 939, "4.12", ["column", "image", "reversed"]],
  968: ["4.14", 937, "4.10", ["first", "next"]],
};

export default async function TransferPage({
  params,
  searchParams,
}: {
  params: Promise<{ topic: string; row: string }>;
  searchParams?: Promise<{ from?: string | string[]; exercise?: string | string[] }>;
}) {
  const { topic, row } = await params;
  if (
    !/^[1-4]\.[1-9]\d?$/.test(topic) ||
    !/^[1-9]\d*$/.test(row) ||
    !Number.isSafeInteger(Number(row))
  )
    notFound();
  const { from, exercise } = (await searchParams) ?? {};
  const pair =
    typeof from === "string" && /^[1-9]\d*$/.test(from) ? earlierPractice[Number(from)] : undefined;
  const source =
    topic === "3.3" && row === "912" && from === "3.13"
      ? from
      : pair && pair[1] === Number(row) && pair[2] === topic
        ? Number(from)
        : undefined;
  const origin =
    !source && typeof exercise === "string" && practiceReturn(topic, exercise, Number(row))
      ? exercise
      : undefined;
  const query = source ? "?from=" + source : origin ? "?exercise=" + origin : "";
  const claims = await requireStudentSessionClaims(
    `/student/lessons/${topic}/checks/${row}${query}`,
  );
  const read = (id: number): Promise<TransferTask | null> =>
    fetchInternalQuery(internal.course.getTransferPractice, { learnerId: claims.sub, row: id });
  const result = await read(Number(row));
  if (!result || result.topic !== topic) notFound();
  // An unavailable optional check must not block the current question.
  let related: Pick<TransferTask, "row" | "topic" | "title"> | undefined;
  let earlierParts: string[] | undefined;
  let returnToPolar = false;
  if (result.row === Number(row)) {
    const earlier = earlierPractice[result.row];
    // A student who opened 911 from 913 needs the return to 913.
    if (!source && earlier && earlier[0] === topic) {
      const [, id, lesson, parts] = earlier;
      const check = await read(id).catch(() => null);
      if (check?.row === id && check.topic === lesson) {
        related = { row: id, topic: lesson, title: check.title };
        // The list of zeros checks conjugation but never asks for multiplicity.
        earlierParts =
          id === 776 && check.parts.some((part) => part.id === "unmatched") ? ["imaginary"] : parts;
      }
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
    } else if (source && pair) {
      const target = await read(source).catch(() => null);
      if (
        target?.row === source &&
        target.topic === pair[0] &&
        needsEarlierPractice(source, target.last, pair[3])
      )
        related = { row: source, topic: target.topic, title: target.title };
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
        related={related}
        earlierParts={earlierParts}
        returnToPolar={returnToPolar}
        exercise={result.row === Number(row) ? origin : undefined}
        previousGraph={previousCurve && <PolynomialGraph graph={previousCurve} />}
      >
        {curve && <PolynomialGraph graph={curve} />}
      </TransferPractice>
    </div>
  );
}
