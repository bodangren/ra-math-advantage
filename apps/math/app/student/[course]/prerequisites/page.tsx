import { outcomeText } from "@/lib/practice/outcome";
import { savedPrerequisiteReview } from "@/components/courses/SavedPrerequisiteReview";
import { PrerequisiteCheck, PrerequisiteSet } from "@/components/courses/PrerequisiteCheck";
import { publicFields, type Stage } from "@/lib/practice/prerequisite-fields";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { PrerequisitePrompt as Prompt } from "@/components/courses/PrerequisitePrompt";
import Link from "next/link";
import { notFound } from "next/navigation";
import lessons from "@/curriculum/prerequisite-lessons.json";
import { links } from "@/curriculum/prerequisite-practice.json";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { enrolledCourses } from "@/lib/courses/catalog";
import { im3PracticeOrigin, type PracticeQuery } from "@/lib/courses/im3-practice";
import { coursePath } from "@/lib/courses/paths";
import { referenceAngleReview, studentPrerequisitePath } from "@/lib/courses/prerequisites";
import { practiceOrigin } from "@/lib/precalc/practice/dashboard-checks";
import { getCourse, isCourseKey } from "@/lib/courses/registry";

function label(code: string) {
  return code.replace(/^\w+\./, code.startsWith("APPC.") ? "Topic " : "Lesson ");
}

const linkStyle = "inline-flex min-h-11 items-center text-primary underline underline-offset-4";

export const metadata = { title: "Prerequisite practice" };

export default async function Prerequisites({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams?: Promise<
    PracticeQuery & {
      lesson?: string | string[];
      pair?: string | string[];
      review?: string | string[];
      checkpoint?: string | string[];
      from?: string | string[];
    }
  >;
}) {
  const { course } = await params;
  if (!isCourseKey(course)) notFound();
  const index = coursePath("student", course, "prerequisites");
  const query = (await searchParams) ?? {};
  const slug = query.lesson;
  const origin = im3PracticeOrigin(query);
  if (origin && (course !== "im3" || slug !== undefined || !origin.target)) notFound();
  const selected =
    query.pair === undefined
      ? undefined
      : links.find((row) => row.from + "-" + row.to === query.pair);
  if (
    query.pair !== undefined &&
    (!selected || slug !== undefined || (origin && selected.to !== origin.target))
  )
    notFound();
  const checkpoint = course === "im1" || course === "im2";
  if (
    query.checkpoint !== undefined &&
    (!checkpoint || query.checkpoint !== "1" || slug === undefined)
  )
    notFound();
  const targets = lessons.filter((row) => row.course === course && row.target);
  const targetCode =
    selected?.target ?? (origin && links.find((row) => row.to === origin.target)?.target);
  const lesson = targets.find((row) => (targetCode ? row.code === targetCode : row.slug === slug));
  if ((selected || origin || slug !== undefined) && !lesson) notFound();

  const topic = selected && course === "precalc" ? selected.target.slice(5) : undefined;
  const apQuery =
    topic && selected
      ? practiceOrigin(topic, undefined, String(selected.to), query.from).query
      : "";
  if (query.from !== undefined && !apQuery) notFound();
  const review = course === "im3" && !origin && referenceAngleReview(query.pair, query.review);
  if (query.review !== undefined && !review) notFound();
  let destination = index + (origin?.query ?? "");
  if (selected)
    destination += (origin ? "&" : "?") + "pair=" + query.pair + apQuery.replace("?", "&");
  else if (lesson && !origin)
    destination =
      studentPrerequisitePath(course, lesson.slug)! + (query.checkpoint ? "&checkpoint=1" : "");
  if (review) destination += "&review=" + review;
  const { claims, courseKey, completed } = await requireCourse("student", params, destination);

  const backToCheckpoint = checkpoint && (selected || query.checkpoint);
  const lessonHref = !lesson
    ? index
    : origin
      ? coursePath("student", courseKey, "practice/skills") + origin.query
      : topic && selected
        ? coursePath(
            "student",
            courseKey,
            `lesson/${topic}/checks/${selected.to}${apQuery}#skill-check`,
          )
        : coursePath("student", courseKey, `lesson/${lesson.slug}`) +
          (review ? "?review=" + review : backToCheckpoint ? "#checkpoint" : "");

  const items = links
    .filter((row) =>
      selected
        ? row === selected
        : row.target === lesson?.code && (!origin || row.to === origin.target),
    )
    .map((row) => ({
      ...row,
      earlier: lessons.find((entry) => entry.code === row.source)!,
    }));
  const saved: {
    canSubmit: boolean;
    relatedChecks?: {
      pair: string;
      otherPair: string;
      courseKey: string;
      submittedAt: number;
      correct: boolean[];
    }[];
    results: {
      pair: string;
      stage: Stage;
      answers: string[];
      correct: boolean[];
      submittedAt: number;
    }[];
  } | null = lesson
    ? await fetchInternalQuery(internal.study.getPrerequisiteAnswers, {
        userId: claims.sub,
        courseKey,
        target: lesson.code,
      })
    : null;
  if (lesson && !saved) notFound();
  function relatedPractice(pair: string) {
    const match = saved?.relatedChecks?.find((row) => row.pair === pair);
    if (!match || !isCourseKey(match.courseKey)) return null;
    const id = match.otherPair.replace(">", "-");
    const time = new Date(match.submittedAt).toISOString();
    return (
      <aside aria-label="Practice in another course" className="rounded-lg border p-3">
        <p>
          You practiced this step in {getCourse(match.courseKey).title}. Result ·{" "}
          {outcomeText(match.correct.filter(Boolean).length, match.correct.length)}.
        </p>
        <p className="text-sm text-muted-foreground">
          Saved <time dateTime={time}>{time.slice(0, 16).replace("T", " ")} UTC</time>
        </p>
        <a
          className={linkStyle}
          target="_blank"
          rel="noopener noreferrer"
          href={coursePath("student", match.courseKey, `prerequisites?pair=${id}#check-${id}`)}
        >
          Review the saved check in a new tab
        </a>
        <p>This course records your answers separately.</p>
      </aside>
    );
  }
  function earlierHelp(from: number) {
    // A skill can itself have several prerequisites. Offer them as choices,
    // without assigning a cause to the student's error.
    return links
      .filter((row) => row.to === from)
      .map((row) => {
        const source = lessons.find((item) => item.code === row.target)!;
        const canPractice =
          source.course === courseKey ||
          access.some((item) => item.courseKey === source.course && !item.completed);
        const id = row.from + "-" + row.to;
        return (
          <details key={id} className="rounded-lg border p-3">
            <summary className="cursor-pointer py-2 font-semibold">More help · {row.title}</summary>
            <p>{row.example}</p>
            <ol className="mt-2 list-decimal space-y-2 pl-5">
              {row.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {canPractice && (
              <>
                <a
                  className={linkStyle}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={coursePath(
                    "student",
                    source.course,
                    `prerequisites?pair=${id}#check-${id}`,
                  )}
                >
                  Practice this step in a new tab
                </a>
                <p>Return to this tab to correct the marked answer.</p>
              </>
            )}
          </details>
        );
      });
  }
  function checkAnswers(from: number, to: number, stage: Stage) {
    const pair = from + ">" + to;
    return (
      <PrerequisiteCheck
        key={claims.sub + pair + stage}
        courseKey={courseKey}
        studentId={claims.sub}
        pair={pair}
        stage={stage}
        fields={publicFields(pair, stage)}
        earlierHelp={stage !== "retry" && earlierHelp(from)}
        canSubmit={saved?.canSubmit === true}
        returnHref={returnHref}
        showTabHint={stage === "retry" && !!selected && !origin && !review && !apQuery}
        returnLabel={
          targetUnavailable
            ? "Back to dashboard"
            : topic
              ? "Return to the skill check"
              : backToCheckpoint
                ? "Go to the checkpoint"
                : origin || review
                  ? "Return to the original question"
                  : "Return to the lesson"
        }
      />
    );
  }
  const access = items.some((row) => row.earlier.course !== courseKey)
    ? await enrolledCourses(claims.sub)
    : [];
  // An IM2 enrollment does not grant access to every lesson. Check each distinct
  // source and target once. Keep practice available if the lesson cannot load.
  const im2Active =
    courseKey === "im2" ? !completed : access.some((c) => c.courseKey === "im2" && !c.completed);
  const im2Lessons = new Set(
    items.flatMap(({ earlier }) =>
      im2Active && earlier.course === "im2" && earlier.code !== lesson?.code ? [earlier.slug] : [],
    ),
  );
  if (im2Active && courseKey === "im2" && lesson) im2Lessons.add(lesson.slug);
  await Promise.all(
    [...im2Lessons].map(async (lessonSlug) => {
      const result = await fetchInternalQuery(internal.integrated.getLesson, {
        courseKey: "im2",
        profileId: claims.sub,
        lessonSlug,
      }).catch(() => null);
      if (!result || result.unassigned) im2Lessons.delete(lessonSlug);
    }),
  );
  const dashboard = `/student/dashboard?course=${courseKey}`;
  const targetUnavailable = courseKey === "im2" && lesson && !im2Lessons.has(lesson.slug);
  const returnHref = targetUnavailable ? dashboard : lessonHref;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <header className="space-y-2">
        <Link href={lesson ? index : dashboard} className={linkStyle}>
          {lesson ? "All prerequisite practice" : "Back to dashboard"}
        </Link>
        <p className="text-muted-foreground">
          {getCourse(courseKey).title}
          {lesson && ` · ${label(lesson.code)}`}
        </p>
        <h1 className="font-display text-3xl font-bold">Prerequisite practice</h1>
        <p>
          {origin || selected || query.checkpoint
            ? "Check an earlier step. A missed answer alone cannot identify the cause."
            : lesson
              ? "Check the step you missed. Open the worked example if you need help."
              : "Choose a lesson to review a step before you try the lesson skill again."}
        </p>
        <p className="text-sm text-muted-foreground">
          This optional practice does not change your mastery.
          {lesson &&
            " The app checks the answer fields. Show your reasoning and proofs on paper for your teacher."}
        </p>
        {lesson && !saved?.canSubmit && (
          <p>You completed this course. You can review your saved answers.</p>
        )}
        {targetUnavailable && saved?.canSubmit && (
          <p>This lesson is unavailable. You can still practice here.</p>
        )}
      </header>
      {!lesson && (await savedPrerequisiteReview(courseKey, claims.sub))}
      {lesson ? (
        <>
          {items.map(
            ({ from, to, earlier, skill, title, check, example, steps, practice, retry }) => (
              <PrerequisiteSet
                key={`${claims.sub}:${from}-${to}`}
                prior={saved?.results.filter((row) => row.pair === from + ">" + to) ?? []}
              >
                <header>
                  <h2 className="font-display text-xl font-semibold">{title}</h2>
                  <p className="text-muted-foreground">
                    {getCourse(earlier.course).title} · {label(earlier.code)}
                  </p>
                  {saved?.canSubmit && (
                    <a className={linkStyle} href={`#retry-${from}-${to}`}>
                      Try the lesson skill first
                    </a>
                  )}
                </header>
                {relatedPractice(from + ">" + to)}
                <section id={`check-${from}-${to}`} tabIndex={-1} className="scroll-mt-24">
                  <h3 className="font-semibold">Check this step</h3>
                  <Prompt question={check} />
                  {checkAnswers(from, to, "check")}
                </section>
                <details id={`example-${from}-${to}`} className="rounded-lg bg-muted p-3">
                  <summary className="cursor-pointer py-2 font-semibold">Worked example</summary>
                  <p>{example}</p>
                  <ol className="mt-2 list-decimal space-y-2 pl-5">
                    {steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {saved?.canSubmit && (
                    <div>
                      <a className={linkStyle} href={`#check-${from}-${to}`}>
                        Return to the earlier step
                      </a>
                    </div>
                  )}
                  {earlier.code !== lesson.code &&
                    (earlier.course === "im2"
                      ? im2Lessons.has(earlier.slug)
                      : earlier.course === courseKey ||
                        access.some((c) => c.courseKey === earlier.course)) && (
                      <Link
                        className={linkStyle}
                        href={coursePath("student", earlier.course, `lesson/${earlier.slug}`)}
                      >
                        Review {getCourse(earlier.course).title} · {label(earlier.code)}
                      </Link>
                    )}
                </details>
                <section id={`practice-${from}-${to}`} tabIndex={-1} className="scroll-mt-24">
                  <h3 className="font-semibold">Try it</h3>
                  <p>{practice}</p>
                  {checkAnswers(from, to, "practice")}
                </section>
                <section
                  id={`retry-${from}-${to}`}
                  tabIndex={-1}
                  className="scroll-mt-24 space-y-2 border-t pt-4"
                >
                  <h3 className="font-semibold">Return to the lesson skill</h3>
                  <p className="text-sm text-muted-foreground">
                    {skill.replace(/^\d+[a-z]+: /, "")}
                  </p>
                  <Prompt question={retry} />
                  {from === 356 && to === 831 && (
                    <>
                      <p>
                        On paper, take the square root of each variance. Write both population
                        standard deviations in minutes. The app checks only the four fields below.
                      </p>
                      {saved?.canSubmit && (
                        <div className="print:hidden">
                          <a
                            className={linkStyle}
                            href="/student/im3/practice/skills?skill=math.us-hs.skill.calculate-standard-deviation-under-a-stated-divisor-convention&form=0"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Practice calculating a population standard deviation in a new tab
                          </a>
                          <p>Return to this tab to compare the two sets.</p>
                        </div>
                      )}
                    </>
                  )}
                  {checkAnswers(from, to, "retry")}
                </section>
              </PrerequisiteSet>
            ),
          )}
          <Link href={returnHref} className={linkStyle}>
            {targetUnavailable
              ? "Back to dashboard"
              : origin
                ? `Return to question ${origin.form + 1}`
                : topic
                  ? "Return to the skill check"
                  : review
                    ? "Return to Example " + review
                    : backToCheckpoint
                      ? "Return to the checkpoint"
                      : `Return to ${label(lesson.code)}`}
          </Link>
        </>
      ) : (
        <ul className="divide-y">
          {targets.map((target) => (
            <li key={target.code} className="py-2">
              <Link
                className={linkStyle + " font-semibold"}
                href={studentPrerequisitePath(courseKey, target.slug)!}
                prefetch={false}
              >
                {label(target.code)} · All steps
              </Link>
              {links
                .filter((row) => row.target === target.code)
                .map(({ from, to, title }) => (
                  <Link
                    key={from + "-" + to}
                    className="flex min-h-11 items-center pl-4 underline underline-offset-4"
                    href={index + "?pair=" + from + "-" + to}
                    prefetch={false}
                  >
                    {title}
                  </Link>
                ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
