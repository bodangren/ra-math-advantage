"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Diagram } from "@/components/student/Im3SkillPractice";
import type { StudentPractice } from "./ClassPractice";

/** The teacher records the result of a new question for a skill that has no new question. */
export function PaperResults({
  studentId,
  courseKey,
  skills,
}: {
  studentId: string;
  courseKey: string;
  skills: StudentPractice["usedUp"];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);
  if (!skills.length && !message) return null;

  async function save(
    { skillId, recorded, title, paperTask }: (typeof skills)[number],
    correct: boolean,
  ) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/teacher/paper-result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, courseKey, skillId, recorded, paperTask, correct }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok)
        throw Error(typeof result?.error === "string" ? result.error : "Could not save.");
      setMessage({ text: `Saved for "${title}".`, failed: false });
      router.refresh();
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : "Could not save.",
        failed: true,
      });
    } finally {
      setBusy(false);
    }
  }

  const button =
    "min-h-11 rounded-md border px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60";
  return (
    <section aria-label="Questions on paper" className="card-workbook space-y-3 p-5">
      <h2 className="text-lg font-semibold">Questions on paper</h2>
      {skills.length > 0 && (
        <>
          <p>
            Teach each skill again. Give a new question on paper. Record the first answer that the
            student gives without help.
          </p>
          <ul className="space-y-3">
            {skills.map((skill) => (
              <li key={skill.skillId} className="space-y-2">
                <p>
                  {skill.title}
                  {skill.recorded > 0 && ` · Results on paper: ${skill.recorded}`}
                </p>
                {skill.example && (
                  <div className="space-y-2 rounded-md bg-muted p-3 text-sm [overflow-wrap:anywhere]">
                    <p className="font-semibold">
                      Write a new question. Use the same operation as the example with different
                      values.
                    </p>
                    <p className="whitespace-pre-line">{skill.example.prompt}</p>
                    {skill.example.chart && <Diagram chart={skill.example.chart} answers={[]} />}
                    <ol className="list-decimal pl-5">
                      {skill.example.fields.map(({ label }, index) => (
                        <li key={index}>{label}</li>
                      ))}
                    </ol>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {[true, false].map((correct) => {
                    const label = correct ? "Correct" : "Not correct yet";
                    return (
                      <button
                        key={label}
                        type="button"
                        className={button}
                        disabled={busy}
                        aria-label={`${label}: ${skill.title}`}
                        onClick={() => void save(skill, correct)}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {message && <p role={message.failed ? "alert" : "status"}>{message.text}</p>}
    </section>
  );
}
