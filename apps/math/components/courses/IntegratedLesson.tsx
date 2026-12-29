import { studentPrerequisitePath } from "@/lib/courses/prerequisites";
import { canonicalCcssCode, CCSS_NOTICE } from "@/lib/courses/ccss";
import { rosterHref } from "@/components/teacher/TeacherRosterFilter";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";
import { LessonChecks } from "@math-platform/lesson-renderer/components";
import { LessonGlossary } from "@/components/lesson/LessonGlossary";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { IntegratedKey } from "@/lib/courses/checkpoints";
import { getCourse } from "@/lib/courses/registry";
import { coursePath } from "@/lib/courses/paths";
import { lessonChecks as early } from "@/lib/courses/im1/lesson-checks-1-5";
import { lessonChecks as middle } from "@/lib/courses/im1/lesson-checks-6-9";
import { lessonChecks as later } from "@/lib/courses/im1/lesson-checks-10-14";
import { lessonChecks as second } from "@/lib/courses/im2/lesson-checks";
import { worksheetPath, worksheetNote } from "@/lib/courses/im2/student-directions";
import first from "@/curriculum/im1/lesson-practice.json";
import paper from "@/curriculum/im2/independent-paper.json";
import questions from "@/curriculum/im2/questions.json";
import review from "@/curriculum/im2/checkpoint-review.json";
import { links } from "@/curriculum/prerequisite-practice.json";
import {
  CompleteReading,
  CourseCheckpoint,
  LessonArticle,
  PhaseList,
  PrintPracticeSheet,
  type CheckpointState,
} from "./CourseCheckpoint";
import { IndependentSection } from "./IndependentSection";
import type { IndependentWorkData } from "./IndependentWork";

type Request = {
  profileId: string;
  courseKey: IntegratedKey;
  lessonSlug: string;
  teacher: boolean;
  classId?: string;
};
type FirstLesson = Pick<(typeof first)[keyof typeof first], "checkpoint" | "paper" | "review"> & {
  mathematicalPractice?: string;
  workedExample?: string;
  construction?: { prompt: string; solution: string; criteria: string };
};
type Notes = {
  title: string;
  unit: number;
  number: number;
  canSave: boolean;
  state: CheckpointState;
  independent?: IndependentWorkData | null;
  standards: { code: string; description: string; primary: boolean }[];
  phases: { title: string; phaseNumber: number; sections: string[]; complete: boolean }[];
};

// Optional practice can check the same operation without changing the saved source.
function earlierChecks(
  course: IntegratedKey,
  target: string,
  steps: { prompt: string; practicePair?: string }[],
) {
  return steps.flatMap(({ prompt, practicePair }) => {
    if (!practicePair) return [];
    const pair = links.find(
      (row) => row.target === target && `${row.from}-${row.to}` === practicePair,
    );
    if (!pair) return [];
    return [
      {
        prompt,
        title: pair.title,
        href: coursePath("student", course, `prerequisites?pair=${practicePair}`),
      },
    ];
  });
}

// The lesson must open without this optional link.
async function readNextLesson(
  userId: string,
  courseKey: IntegratedKey,
  unitNumber: number,
  lessonNumber: number,
) {
  try {
    const next: { slug: string; title: string; number: string } | null = await fetchInternalQuery(
      internal.student.getNextLesson,
      { userId, courseKey, unitNumber, lessonNumber },
    );
    return next
      ? {
          href: coursePath("student", courseKey, `lesson/${next.slug}`),
          label: `${next.number} ${next.title}`,
        }
      : undefined;
  } catch {
    return undefined;
  }
}

const markdown =
  "my-4 leading-7 [&_img]:max-w-full [&_p]:my-3 [&_li]:my-1 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_table]:block [&_table]:overflow-x-auto [&_.katex-display]:overflow-x-auto";
export async function IntegratedLesson({
  profileId,
  courseKey,
  lessonSlug,
  teacher,
  classId,
}: Request) {
  const lesson = { profileId, courseKey, lessonSlug };
  const result: Notes | { unassigned: true } | null = await fetchInternalQuery(
    internal.integrated.getLesson,
    lesson,
  );
  if (!result) notFound();
  if ("unassigned" in result)
    return (
      <section className="mx-auto max-w-3xl space-y-4 p-8">
        <h1 className="text-2xl font-semibold">Lesson assignment required</h1>
        <p>Ask your teacher to assign this lesson.</p>
        <Link href="/student/dashboard" className="underline">
          Dashboard
        </Link>
      </section>
    );
  const { unit, number, state, phases, standards } = result;
  const course = getCourse(courseKey);
  const savesWork = !teacher && result.canSave;
  const next = savesWork ? await readNextLesson(profileId, courseKey, unit, number) : undefined;
  const prerequisite = !teacher && studentPrerequisitePath(courseKey, lessonSlug);
  const checks =
    courseKey === "im1"
      ? (early[lessonSlug] ?? middle[lessonSlug] ?? later[lessonSlug])
      : second[lessonSlug];
  const item: FirstLesson | undefined =
    courseKey === "im1" ? first[lessonSlug as keyof typeof first] : undefined;
  const task = item?.paper ?? paper[lessonSlug as keyof typeof paper];
  const key = item?.checkpoint ?? questions[lessonSlug as keyof typeof questions];
  const guide: FirstLesson["review"] &
    Partial<Record<"product" | "root" | "outer" | "equation", FirstLesson["review"]["specific"]>> =
    item?.review ?? review[lessonSlug as keyof typeof review];
  return (
    <LessonArticle
      key={profileId + courseKey + lessonSlug}
      className="mx-auto max-w-3xl space-y-6 px-4 py-8 [overflow-wrap:anywhere] print:p-0"
    >
      <a
        className="inline-block py-2 font-semibold text-primary underline print:hidden"
        href={
          teacher
            ? rosterHref(coursePath("teacher", courseKey, "lessons"), { classId })
            : `/student/dashboard?course=${courseKey}`
        }
      >
        {teacher ? "Lesson assignments" : "Dashboard"}
      </a>
      <header className="space-y-3 print:hidden">
        <p className="font-semibold text-primary">
          {course.title} · Lesson {unit}.{number}
        </p>
        <h1 className="font-display text-3xl font-bold">{result.title}</h1>
        {teacher && <p>Teacher preview</p>}
        {prerequisite && (
          <a
            href={prerequisite}
            className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          >
            Practice earlier skills
          </a>
        )}
        {item?.mathematicalPractice && <p>Mathematical practice {item.mathematicalPractice}</p>}
        {standards.length > 0 && (
          <details>
            <summary className="cursor-pointer py-2 font-semibold">Lesson standards</summary>
            <ul className="space-y-2">
              {standards.map((row) => (
                <li key={row.code}>
                  <strong>{canonicalCcssCode(row.code)}</strong> ·{" "}
                  {row.primary ? "Primary" : "Supporting"} · {row.description}
                </li>
              ))}
            </ul>
            {!teacher && <p className="mt-3 text-sm text-muted-foreground">{CCSS_NOTICE}</p>}
          </details>
        )}
        <div className="flex flex-wrap items-center gap-x-6">
          <a
            className="inline-flex min-h-11 items-center font-semibold text-primary underline"
            href="#checkpoint"
          >
            Go to checkpoint
          </a>
          <PrintPracticeSheet />
        </div>
        <PhaseList
          // The dashboard also counts the Independent work and the checkpoint.
          phases={[
            ...phases.map(({ title, phaseNumber, complete }) => ({
              id: `section-${phaseNumber}`,
              title,
              complete,
            })),
            ...(result.independent
              ? [
                  {
                    id: "independent",
                    title: "Independent work",
                    complete: result.independent.feedback.length > 0,
                  },
                ]
              : []),
            { id: "checkpoint", title: "Checkpoint", complete: state.stage === "solved" },
          ]}
          showProgress={savesWork}
        />
      </header>
      <section aria-label="Practice sheet" className="hidden space-y-5 leading-relaxed print:block">
        <h2 className="text-xl font-bold">
          {course.title} · Lesson {unit}.{number} · {result.title}
        </h2>
        <p>Name ___________________________ &nbsp; Date ________________</p>
        <h3 className="font-semibold">Work on paper</h3>
        <p>{task.prompt}</p>
        <p>Show your reasoning. Use extra paper if you need it.</p>
        {item?.construction && (
          <div className="break-inside-avoid">
            <h3 className="font-semibold">Construction on paper</h3>
            <p>{item.construction.prompt}</p>
          </div>
        )}
        <div className="break-inside-avoid border-t pt-4">
          <h3 className="font-semibold">Checkpoint question</h3>
          <p>{key.prompt}</p>
          <p className="mt-6">Answer ____________________________________</p>
        </div>
      </section>
      <div id="lesson-work" className="print:hidden" tabIndex={-1}>
        {phases.map((phase) => (
          <section
            key={phase.phaseNumber}
            className="border-t border-border py-5"
            id={`section-${phase.phaseNumber}`}
          >
            <h2 className="font-display text-xl font-semibold">
              {phase.title.replaceAll("^2", "²").replaceAll("theta", "θ")}
            </h2>
            <LessonGlossary
              course={courseKey}
              topic={unit + "." + number}
              content={phase.sections.join("\n")}
            />
            {phase.sections.map((text, index) => (
              <LessonMarkdownRenderer
                key={index}
                className={markdown}
                content={text
                  .replaceAll(
                    "](/curriculum/worksheets/",
                    "](/curriculum/" + courseKey + "/worksheets/",
                  )
                  .replace(/^##\s+([^\n]+)\n+/, (heading, title: string) =>
                    title.trim() === phase.title ? "" : heading,
                  )}
              />
            ))}
            {savesWork && (
              <CompleteReading
                lesson={lesson}
                phaseNumber={phase.phaseNumber}
                complete={phase.complete}
              />
            )}
          </section>
        ))}
        {item?.workedExample && (
          <LessonMarkdownRenderer
            content={item.workedExample.replaceAll(
              "/curriculum/module-",
              "/curriculum/im1/module-",
            )}
            className={markdown}
          />
        )}
        {item?.construction && (
          <section>
            <h2 className="font-display text-xl font-semibold">Construction on paper</h2>
            <p>{item.construction.prompt}</p>
          </section>
        )}
        {courseKey === "im2" && (
          <p>
            {worksheetNote(unit, number)}{" "}
            <a
              className="inline-block py-3 text-primary underline"
              href={worksheetPath(unit, number)}
              target="_blank"
              rel="noreferrer"
            >
              Open the worksheet and figures (PDF)
            </a>
          </p>
        )}
        <IndependentSection
          work={result.independent}
          lesson={lesson}
          teacher={teacher}
          canSave={result.canSave}
        />
        {teacher || !result.canSave ? (
          <section id="checkpoint" className="space-y-3 rounded-xl border border-border p-5">
            <h2 className="text-xl font-semibold">Checkpoint</h2>
            <p>{state.prompt}</p>
            {state.feedback && <p>{state.feedback}</p>}
            {teacher && (
              <details>
                <summary className="cursor-pointer py-2 font-semibold">Teacher key</summary>
                <h3 className="mt-3 font-semibold">Paper task</h3>
                <p>{task.solution}</p>
                <p>{task.criteria}</p>
                {item?.construction && (
                  <p>
                    {item.construction.solution} {item.construction.criteria}
                  </p>
                )}
                <h3 className="mt-3 font-semibold">Checkpoint solution</h3>
                <p>{key.explanation}</p>
                <p>{guide.teacher}</p>
                {[guide.specific, guide.product, guide.outer, guide.root, guide.equation].map(
                  (branch) =>
                    branch && (
                      <div className="mt-3 space-y-1" key={branch.prompt}>
                        <h3 className="font-semibold">
                          Check an answer of {branch.wrong}
                          {"alsoWrong" in branch && <> or {branch.alsoWrong}</>}
                        </h3>
                        <p>
                          {branch.title} ·{" "}
                          {"source" in branch && typeof branch.source === "string"
                            ? branch.source
                            : "This lesson"}
                        </p>
                        <p>{branch.teacher}</p>
                        <p>{branch.prompt}</p>
                        <p>{branch.explanation}</p>
                      </div>
                    ),
                )}
                <h3 className="mt-3 font-semibold">General review · {guide.title}</h3>
                <p>{guide.source}</p>
                <p>{guide.step.prompt}</p>
                <p>{guide.step.explanation}</p>
                <h3 className="mt-3 font-semibold">Follow-up question</h3>
                <p>{guide.retry.prompt}</p>
                <p>{guide.retry.explanation}</p>
              </details>
            )}
          </section>
        ) : (
          <CourseCheckpoint
            lesson={lesson}
            initial={state}
            next={next}
            practice={
              prerequisite
                ? {
                    href: prerequisite + "&checkpoint=1",
                    checks: earlierChecks(
                      courseKey,
                      `${courseKey.toUpperCase()}.${unit}.${number}`,
                      [guide.specific, guide.step],
                    ),
                  }
                : undefined
            }
          />
        )}
      </div>
      {checks && (
        <div className="print:hidden">
          <LessonChecks
            checks={checks}
            returnId="lesson-work"
            savedPracticeBase={
              !teacher && result.canSave ? coursePath("student", courseKey, "") : undefined
            }
          />
        </div>
      )}
      <a className="inline-block py-3 text-primary underline print:hidden" href="#lesson-work">
        Back to the lesson
      </a>
    </LessonArticle>
  );
}
