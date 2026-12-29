"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Reason } from "@/lib/mastery/next";
import type { PublicQuestion } from "@/lib/practice/skill-questions";
import { outcomeText } from "@/lib/practice/outcome";
import { studentLessonPath } from "@/lib/student/navigation";
import { AnswerFields, useFormReady } from "./AnswerFields";
import { Diagram } from "./Im3SkillPractice";

export type DailyQuestion = PublicQuestion & {
  skillId: string;
  form: number;
  version: number;
  reason: Reason;
  title: string;
  target?: string;
  /** The lesson of this course that teaches the skill. */
  lesson?: { slug: string; number: string };
};

function why({ reason, target }: DailyQuestion) {
  switch (reason) {
    case "review":
      return "Review. You learned this skill before.";
    case "class":
      return "Class skill.";
    case "check":
      return target ? `Check an earlier skill for ${target}.` : "Check an earlier skill.";
    case "repair":
      return target
        ? `Practice an earlier skill for ${target}.`
        : "Practice after a missed question.";
    case "return":
      return "Back to the class skill. This is a new question.";
  }
}

export function DailyPractice({
  courseKey,
  studentId,
  today = 0,
  question,
}: {
  courseKey: string;
  studentId: string;
  today?: number;
  question: DailyQuestion;
}) {
  const router = useRouter();
  const ready = useFormReady();
  const [answers, setAnswers] = useState(() => question.fields.map(() => ""));
  const [result, setResult] = useState<{
    correct: boolean[];
    hints: string[];
    workedExample?: string;
  }>();
  const answered = result ? today + 1 : today;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { chart } = question;

  async function save(work: string[]) {
    if (busy || result) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/practice/daily", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-lesson-user": studentId },
        body: JSON.stringify({
          courseKey,
          skillId: question.skillId,
          form: question.form,
          version: question.version,
          answers: work,
        }),
      });
      if (response.status === 409) return router.refresh();
      // The answer is not a number. Nothing is saved, and the student can correct it.
      if (response.status === 422) return setError((await response.json()).error);
      if (!response.ok) throw new Error();
      setResult(await response.json());
      if (!work.length) setAnswers(question.fields.map(() => ""));
    } catch {
      setError("We could not save your answer. Your work is still here. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="space-y-5 rounded-xl border bg-card p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        void save(answers);
      }}
    >
      {answered > 0 && <p aria-live="polite">Questions answered today: {answered}</p>}
      <p className="text-muted-foreground">{why(question)}</p>
      {/* The name of the skill can tell the student the method or an answer. */}
      <h2 className="text-xl font-semibold">{result ? question.title : "Question"}</h2>
      <p className="text-lg leading-relaxed whitespace-pre-line">{question.prompt}</p>
      {chart && <Diagram chart={chart} answers={answers} />}
      <AnswerFields
        fields={question.fields}
        answers={answers}
        correct={result?.correct}
        busy={busy || !ready || !!result}
        change={(i, value) => setAnswers(answers.map((old, j) => (i === j ? value : old)))}
      />
      {!result && (
        <div className="flex flex-wrap gap-3">
          <button
            className="min-h-11 rounded-md bg-primary px-5 py-2 font-bold text-primary-foreground disabled:opacity-60"
            disabled={busy || !ready}
          >
            {busy ? "Saving…" : "Check answer"}
          </button>
          <button
            type="button"
            className="min-h-11 rounded-md border px-5 py-2 font-semibold disabled:opacity-60"
            disabled={busy || !ready}
            onClick={() => save([])}
          >
            I do not know this yet
          </button>
        </div>
      )}
      <div role="status" className="space-y-2">
        {result && (
          <p className="font-semibold">
            {outcomeText(result.correct.filter(Boolean).length, result.correct.length)}.
            {result.correct.includes(false) &&
              " The next question helps you find the step that you need."}
          </p>
        )}
        {result?.hints.map((hint) => (
          <p key={hint}>{hint}</p>
        ))}
        {!question.lesson && result?.workedExample && (
          <section className="rounded-lg bg-muted p-4">
            <h3 className="mb-1 font-semibold">Worked example</h3>
            <p className="leading-relaxed wrap-anywhere">{result.workedExample}</p>
          </section>
        )}
        {question.lesson && result?.correct.includes(false) && (
          <Link
            className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
            href={studentLessonPath(question.lesson.slug, courseKey)}
          >
            Study Lesson {question.lesson.number}
          </Link>
        )}
      </div>
      {result && (
        <button
          type="button"
          className="min-h-11 rounded-md bg-primary px-5 py-2 font-bold text-primary-foreground"
          onClick={() => router.refresh()}
        >
          Next question
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
