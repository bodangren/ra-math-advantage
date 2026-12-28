import Link from "next/link";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { coursePath } from "@/lib/courses/paths";
import { pairFor, publicFields, type Stage } from "@/lib/practice/prerequisite-fields";

const titles = {
  check: "Check this step",
  practice: "Try it",
  retry: "Return to the lesson skill",
};

export async function savedPrerequisiteReview(courseKey: string, userId: string) {
  const results: { pair: string; stage: Stage; correct: boolean[] }[] | null =
    await fetchInternalQuery(internal.study.getPrerequisiteReview, { courseKey, userId }).catch(
      () => null,
    );
  if (!results)
    return <p role="status">We could not load saved steps. Reload this page to try again.</p>;

  const items = results.flatMap(({ pair, stage, correct }) => {
    const row = pairFor(courseKey, pair);
    if (!row) return [];
    const fields = publicFields(pair, stage);
    const missed = fields.filter((_, index) => correct[index] === false);
    if (!missed.length || correct.length !== fields.length) return [];
    const id = row.from + "-" + row.to;
    const lesson = row.target.replace(/^\w+\./, courseKey === "precalc" ? "Topic " : "Lesson ");
    const href = coursePath(
      "student",
      courseKey,
      "prerequisites?pair=" + id + "#" + stage + "-" + id,
    );
    return [
      <li key={id + stage} className="py-2 text-sm">
        <Link
          href={href}
          prefetch={false}
          className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
        >
          {lesson} · {row.title} · {titles[stage]}
        </Link>
        <p className="break-words">{missed.map(({ label }) => label).join(" · ")}</p>
      </li>,
    ];
  });
  if (!items.length) return null;
  return (
    <section
      aria-labelledby="saved-steps"
      className="rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <h2 id="saved-steps" className="font-display text-lg font-semibold">
        Saved steps to review
      </h2>
      <p className="mt-1 text-sm">
        Open a question to review the marked answers. This practice does not change your grade or
        mastery.
      </p>
      <ul className="divide-y divide-border">{items.slice(0, 3)}</ul>
      {items.length > 3 && (
        <details>
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            More saved questions ({items.length - 3})
          </summary>
          <ul className="divide-y divide-border">{items.slice(3)}</ul>
        </details>
      )}
    </section>
  );
}
