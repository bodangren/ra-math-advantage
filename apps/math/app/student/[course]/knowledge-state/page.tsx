import { savedPrerequisiteReview } from "@/components/courses/SavedPrerequisiteReview";
import { coursePath } from "@/lib/courses/paths";
import { studentDashboardPath, studentLessonPath } from "@/lib/student/navigation";
import { isCourseKey } from "@/lib/courses/registry";
import Link from "next/link";
import { loadObjectives } from "@/lib/mastery/load";
import { ObjectiveStates, type ObjectiveRow } from "@/components/courses/ObjectiveStates";
import type { LessonPracticeReceipt } from "@/lib/activities/submission";
import type { StudentVisualizationV1 } from "@math-platform/knowledge-space-practice";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import { resolveStudentSkills } from "@/lib/student/skill-lessons.server";
import { RecommendedNextPanel } from "@/components/student/RecommendedNextPanel";
import { im3SkillSets, publicProblem } from "@/lib/practice/im3-skills";

async function recentSkillReview(userId: string) {
  const attempts: { id: string; form: number; correct: boolean[] }[] | null =
    await fetchInternalQuery(internal.study.getIm3SkillAttempts, { userId }).catch(() => null);
  if (!attempts)
    return (
      <p role="status">We could not load recent skill answers. Reload this page to try again.</p>
    );

  // The query returns the 24 most recent answers, newest first. A correction
  // replaces the earlier result for that question only.
  const seen = new Set<string>();
  for (const { id, form, correct } of attempts) {
    const key = id + ":" + form;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!correct.includes(false)) continue;
    const set = im3SkillSets.find((s) => s.id === id);
    const question = set && publicProblem(id, form);
    if (!set || !question || correct.length !== question.fields.length) continue;
    const missed = question.fields.filter((_, i) => !correct[i]);
    return (
      <section
        aria-labelledby="skill-review"
        className="rounded-xl border border-border bg-card p-4 text-sm sm:p-6"
      >
        <h2 id="skill-review" className="font-display text-lg font-semibold">
          Review skill practice
        </h2>
        <Link
          href={`/student/im3/practice/skills?skill=${encodeURIComponent(set.id)}&form=${form}`}
          className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
        >
          {set.title} · Question {form + 1}
        </Link>
        <p>Check {missed.map(({ label }) => label).join(" · ")}.</p>
      </section>
    );
  }
  return null;
}

export const metadata = { title: "My skills" };

export default async function StudentKnowledgeStatePage({ params }: { params: CourseParams }) {
  const { course } = await params;
  const studentSkillsPath = isCourseKey(course)
    ? coursePath("student", course, "knowledge-state")
    : "/student/dashboard";
  const { claims, courseKey } = await requireCourse("student", params, studentSkillsPath);
  const im3 = courseKey === "im3";
  const student = { studentId: claims.sub, ...(!im3 && { courseKey }) };
  type Step = Pick<
    NonNullable<LessonPracticeReceipt["stepProgress"]>[number],
    "lesson" | "example" | "title" | "correct" | "nextExample"
  >;
  type Question = {
    skill: string;
    lesson: string;
    example: number;
    ready: boolean;
    reviewStep?: string;
  };
  const [progress, steps, suggestions, savedSteps, skillReview, objectives]: [
    StudentVisualizationV1 | null,
    Step[] | null,
    Question[] | null,
    Awaited<ReturnType<typeof savedPrerequisiteReview>>,
    Awaited<ReturnType<typeof recentSkillReview>>,
    ObjectiveRow[] | null | undefined,
  ] = await Promise.all([
    fetchInternalQuery("student/knowledge_state:getStudentKnowledgeState", student).catch(
      () => null,
    ),
    im3
      ? fetchInternalQuery("student/knowledge_state:getPracticeSteps", student).catch(() => null)
      : [],
    im3
      ? fetchInternalQuery("student/knowledge_state:getNextIndependent", student).catch(() => null)
      : [],
    savedPrerequisiteReview(courseKey, claims.sub),
    im3 ? recentSkillReview(claims.sub) : null,
    loadObjectives(claims.sub, courseKey).catch(() => undefined),
  ]);

  const back = (
    <Link
      href={studentDashboardPath(courseKey)}
      className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
    >
      Back to Dashboard
    </Link>
  );
  if (!progress) {
    return (
      <section role="alert" className="max-w-4xl mx-auto space-y-4 px-4 sm:px-6 py-8">
        {back}
        <h1 className="text-2xl font-display font-bold">Progress is unavailable</h1>
        <p>We could not load your progress. Try again.</p>
        <Link
          className="inline-flex min-h-11 items-center text-primary underline"
          href={studentSkillsPath}
        >
          Retry
        </Link>
      </section>
    );
  }

  const questions = Array.isArray(suggestions)
    ? suggestions.filter(
        (suggestion) =>
          suggestion &&
          typeof suggestion.skill === "string" &&
          suggestion.skill.trim() &&
          typeof suggestion.lesson === "string" &&
          /^[1-9]\d*\.[1-9]\d*$/.test(suggestion.lesson) &&
          Number.isInteger(suggestion.example) &&
          suggestion.example >= 1 &&
          suggestion.example <= 99 &&
          typeof suggestion.ready === "boolean" &&
          (suggestion.reviewStep === undefined ||
            (suggestion.ready &&
              typeof suggestion.reviewStep === "string" &&
              suggestion.reviewStep.trim())),
      )
    : [];
  const units: StudentDashboardUnit[] | null =
    progress.ready.length || steps?.length || questions.length
      ? await fetchInternalQuery(internal.student.getDashboardData, {
          userId: claims.sub,
          courseKey,
        }).catch(() => null)
      : [];
  const dashboard = buildStudentDashboardViewModel(units ?? [], courseKey);
  const { recommendedNext } = resolveStudentSkills(progress, dashboard.units, courseKey);
  const lessons = dashboard.units.flatMap((unit) => unit.lessons);
  const accessible = lessons.filter((row) => !row.isLocked);
  const available = questions.flatMap((candidate) => {
    const slug = "module-" + candidate.lesson.replace(".", "-lesson-");
    const matches = lessons.filter((row) => row.slug === slug);
    if (matches.length !== 1 || matches[0].isLocked || matches[0].lessonNumber !== candidate.lesson)
      return [];
    return [{ ...candidate, path: studentLessonPath(slug) }];
  });
  const review = available.find((item) => item.reviewStep);
  const question = available.find((item) => !item.reviewStep);
  const listedStep =
    review &&
    steps?.find((step) => step.lesson === review.lesson && step.example === review.example);
  const loadFailed = units === null || suggestions === null;
  const nothingToShow =
    !loadFailed &&
    !recommendedNext.length &&
    !savedSteps &&
    !skillReview &&
    steps?.length === 0 &&
    !review &&
    !question;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6 py-6">
      <div>
        {back}
        <h1 className="text-3xl font-display font-bold text-foreground">My skills</h1>
        <p>
          The app reports an objective after at least 12 independent answers. Mastery also needs
          correct answers on two or more days. Answers with help do not count.
        </p>
      </div>
      <nav aria-label="Practice" className="flex flex-wrap gap-x-6">
        <Link
          className="inline-flex min-h-11 items-center text-primary underline"
          href={coursePath("student", courseKey, "practice")}
        >
          {im3 || courseKey === "precalc" ? "Daily Practice" : "Open practice"}
        </Link>
        {im3 && (
          <Link
            className="inline-flex min-h-11 items-center text-primary underline"
            href={coursePath("student", courseKey, "practice/skills")}
          >
            Practice a specific skill
          </Link>
        )}
      </nav>
      <RecommendedNextPanel recommendedNext={recommendedNext} />
      {savedSteps}
      {skillReview}
      {steps === null ? (
        <p role="status">We could not load practice. Reload this page to try again.</p>
      ) : steps.length > 0 ? (
        <section
          aria-labelledby="practice-heading"
          className="rounded-xl border border-border bg-card p-4 sm:p-6"
        >
          <h2 id="practice-heading" className="font-display text-lg font-semibold">
            Continue practice
          </h2>
          <p className="mt-1 text-sm">
            Check the missed step. Three correct answers on new questions complete the practice
            goal.
          </p>
          <ul className="mt-2 divide-y divide-border">
            {steps.map((step) => {
              const lesson = accessible.find((row) => row.lessonNumber === step.lesson);
              return (
                <li key={step.lesson} className="py-3 text-sm">
                  <strong>{step.title}</strong> · {step.correct} of 3
                  {lesson ? (
                    <div>
                      {step === listedStep &&
                        review?.reviewStep &&
                        review.reviewStep !== step.title && (
                          <p>Check your latest answer · {review.reviewStep}</p>
                        )}
                      <Link
                        href={coursePath(
                          "student",
                          courseKey,
                          `lesson/${lesson.slug}?review=${step.example}`,
                        )}
                        className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
                      >
                        Review Lesson {step.lesson} · Example {step.example}
                      </Link>
                      {step.nextExample && <p>Try Example {step.nextExample} when it opens.</p>}
                    </div>
                  ) : (
                    <p>
                      Ask your teacher about Lesson {step.lesson}, Example {step.example}.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      {review && !listedStep && (
        <section
          aria-labelledby="review-heading"
          className="rounded-xl border border-border bg-card p-4 text-sm sm:p-6"
        >
          <h2 id="review-heading" className="font-display text-lg font-semibold">
            Review a recent answer
          </h2>
          <p className="mt-2 font-semibold">{review.skill}</p>
          <p>{review.reviewStep}</p>
          <p>
            Check this step in your saved answer. A correction does not count as a new question.
          </p>
          <Link
            href={`${review.path}?review=${review.example}`}
            className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          >
            Review Lesson {review.lesson} · Example {review.example}
          </Link>
        </section>
      )}
      {question && (
        <section
          aria-labelledby="next-question-heading"
          className="rounded-xl border border-border bg-card p-4 text-sm sm:p-6"
        >
          <h2 id="next-question-heading" className="font-display text-lg font-semibold">
            Next question
          </h2>
          <p className="mt-2 font-semibold">{question.skill}</p>
          {!question.ready && (
            <p>Complete the earlier steps to reach Example {question.example}.</p>
          )}
          <Link
            href={question.ready ? `${question.path}?review=${question.example}` : question.path}
            className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          >
            {question.ready
              ? `Try Lesson ${question.lesson} · Example ${question.example}`
              : `Continue Lesson ${question.lesson}`}
          </Link>
        </section>
      )}
      <section aria-labelledby="objectives" className="rounded-xl border bg-card p-4 sm:p-6">
        <h2 id="objectives" className="font-display text-lg font-semibold">
          Objectives
        </h2>
        {objectives === undefined ? (
          <p role="status">We could not load your objectives. Reload this page to try again.</p>
        ) : (
          <ObjectiveStates rows={objectives} />
        )}
      </section>
      {nothingToShow && <p>Go back to the dashboard to continue your lessons.</p>}
      {loadFailed && (
        <p role="status">We could not load your next work. Reload this page to try again.</p>
      )}
    </div>
  );
}
