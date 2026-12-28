import { lessonPageTitle } from "@/lib/student/page-title";
import { PolynomialGraph } from "@math-platform/app-shell/components";
import Link from "next/link";
import { notFound } from "next/navigation";
import { links } from "@/curriculum/prerequisite-practice.json";
import { TransferPractice, type CheckLink } from "@/components/precalc/student/TransferPractice";
import { earlierPractice, practiceOrigin } from "@/lib/precalc/practice/dashboard-checks";
import { needsEarlierPractice } from "@/lib/precalc/practice/transfer-recovery";
import type { TransferTask } from "@/lib/precalc/practice/transfer-question";
import { requireCourse } from "@/lib/courses/access";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

// Use the teacher report's operations when the earlier transfer question
// covers different steps or the student has no earlier transfer question.
const prerequisiteParts: Partial<Record<string, string[]>> = {
  "70-891": ["difference"],
  "290-963": ["base"],
  "745-860": ["velocity"],
  "859-862": ["least"],
  "40-873": ["left", "right"],
  "141-898": ["linear", "exponential"],
  "780-899": ["forward", "reverse"],
  "157-902": ["reflection", "point", "anchor", "asymptote"],
  "52-929": ["slope", "upright"],
  "939-940": ["column", "order"],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ course: string; lessonSlug: string }>;
}) {
  const { course, lessonSlug } = await params;
  return { title: `Skill check · ${lessonPageTitle(course, lessonSlug)}` };
}

export default async function TransferPage({
  params,
  searchParams,
}: {
  params: Promise<{ course: string; lessonSlug: string; row: string }>;
  searchParams?: Promise<{ from?: string | string[]; exercise?: string | string[] }>;
}) {
  const { lessonSlug: topic, row } = await params;
  if (
    !/^[1-4]\.[1-9]\d?$/.test(topic) ||
    !/^[1-9]\d*$/.test(row) ||
    !Number.isSafeInteger(Number(row))
  )
    notFound();
  const { from, exercise } = (await searchParams) ?? {};
  const { pair, source, origin, query } = practiceOrigin(topic, exercise, row, from);
  const { claims, courseKey, completed } = await requireCourse(
    "student",
    params,
    `/student/precalc/lesson/${topic}/checks/${row}${query}`,
  );
  if (courseKey !== "precalc") notFound();
  const read = (id: number): Promise<TransferTask | null> =>
    fetchInternalQuery(internal.precalc.course.getTransferPractice, {
      learnerId: claims.sub,
      row: id,
    });
  const result = await read(Number(row));
  if (!result || result.topic !== topic) notFound();
  // An unavailable optional check must not block the current question.
  let earlierCheck: (CheckLink & { parts: string[] }) | undefined;
  let returnCheck: CheckLink | undefined;
  let returnToPolar = false;
  if (result.row === Number(row)) {
    const earlier = earlierPractice[result.row];
    // Row 911 can offer 942 while the student still needs the return to 913.
    if (earlier && earlier[0] === topic) {
      const [, id, lesson, parts] = earlier;
      const check = await read(id).catch(() => null);
      if (check?.row === id && check.topic === lesson) {
        // The list of zeros checks conjugation but never asks for multiplicity.
        earlierCheck = {
          row: id,
          topic: lesson,
          title: check.title,
          parts:
            id === 776 && check.parts.some((part) => part.id === "unmatched")
              ? ["imaginary"]
              : parts,
        };
      }
    }
    if (source === "3.13") {
      const polar = await fetchInternalQuery(internal.precalc.course.getLesson, {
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
    } else if (typeof source === "number" && pair) {
      const target = await read(source).catch(() => null);
      if (
        target?.row === source &&
        target.topic === pair[0] &&
        needsEarlierPractice(source, target.last, pair[3])
      )
        returnCheck = { row: source, topic: target.topic, title: target.title };
    }
  }
  const { curve, previousCurve, ...task } = result;
  const prerequisites = links.flatMap(({ target, from, to, title }) => {
    if (to !== Number(row) || to !== task.row || target !== "APPC." + topic) return [];
    const pair = from + "-" + to;
    const earlier = earlierPractice[to];
    const parts = prerequisiteParts[pair] ?? (earlier?.[1] === from ? earlier[3] : undefined);
    return parts ? [{ pair, title, parts }] : [];
  });
  return (
    <div className="mx-auto max-w-2xl p-5">
      <Link className="underline" href={`/student/precalc/lesson/${topic}#independent-checks`}>
        Return to Topic {topic}
      </Link>
      <h1 className="mt-5">{task.title}</h1>
      <TransferPractice
        key={[claims.sub, task.nodeId, task.attempt, completed].join(":")}
        lessonUser={claims.sub}
        completed={completed}
        task={task}
        earlierCheck={earlierCheck}
        returnCheck={returnCheck}
        prerequisites={prerequisites}
        returnToPolar={returnToPolar}
        exercise={result.row === Number(row) ? origin : undefined}
        previousGraph={previousCurve && <PolynomialGraph graph={previousCurve} />}
      >
        {curve && <PolynomialGraph graph={curve} />}
      </TransferPractice>
    </div>
  );
}
