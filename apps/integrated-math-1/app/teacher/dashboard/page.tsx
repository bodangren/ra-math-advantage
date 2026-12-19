import Link from "next/link";
import { TranslationExposureForm } from "@/components/teacher/TranslationExposureForm";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import blueprints from "@/curriculum/skill-graph/blueprints.json";
import skills from "@/curriculum/skill-graph/nodes.json";

function TranslationPracticePreview() {
  const blueprint = blueprints.blueprints.find(
    (item) => item.generatorKey === "1-1-verbal-to-numerical",
  );
  const skill = skills.nodes.find((item) => item.id === blueprint?.nodeId);
  const worked = blueprint?.workedExampleSpec?.rendererProps?.template;
  const guided = blueprint?.guidedPracticeSpec?.rendererProps?.template;
  const independent = blueprint?.independentPracticeSpec?.rendererProps?.template;
  if (!skill || !blueprint || !worked || !guided || !independent) return null;

  return (
    <details className="mx-auto mt-8 max-w-2xl rounded-panel border p-4 text-left">
      <summary className="cursor-pointer font-semibold">Preview Lesson 1.1 practice</summary>
      <div className="mt-3 space-y-2">
        <p>Skill review · {skill.reviewStatus}</p>
        <p>Practice review · {blueprint.reviewStatus}</p>
        <p>
          Ask which numbers to group before multiplying. Students need a new expression for each
          independent check. This preview shows the first expression. It does not publish practice
          or confirm instruction.
        </p>
        <ol className="space-y-2">
          {[
            ["Worked", worked],
            ["Guided", guided],
            ["Independent", independent],
          ].map(([mode, template]) => (
            <li key={mode}>
              <strong>{mode}</strong>
              <p>{template.replace(": {{blank:expression}}", ".")}</p>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}

export default async function TeacherDashboard() {
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const candidates = await fetchInternalQuery(
    internal.activities.getTeacherTranslationExposureCandidates,
    { teacherId: claims.sub as Id<"profiles"> },
  );
  return (
    <div className="max-w-content mx-auto px-6 py-16">
      <div className="text-center py-20">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-panel mb-6"
          style={{ backgroundColor: "oklch(0.60 0.14 195 / 0.10)" }}
        >
          <span className="text-3xl" aria-hidden="true">
            👨‍🏫
          </span>
        </div>
        <h1
          className="text-primary-text mb-4 font-display"
          style={{ fontSize: "32px", fontWeight: 700 }}
        >
          Teacher Dashboard
        </h1>
        <p className="text-secondary-text text-lg mb-8 max-w-md mx-auto">
          Review saved Guided answers. Confirm the lesson only for students who received
          instruction.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/curriculum" className="btn-secondary">
            View Curriculum
          </Link>
          <Link href="/teacher/assessments" className="btn-secondary">
            Review tests and retakes
          </Link>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
        <TranslationPracticePreview />
        <TranslationExposureForm candidates={candidates} />
      </div>
    </div>
  );
}
