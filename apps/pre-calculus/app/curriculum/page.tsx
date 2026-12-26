import Link from "next/link";
import topicIndex from "@/curriculum/source/college-board/ced-topic-index.json";

const units = topicIndex.units;
const lessonCount = units.reduce((total, unit) => total + unit.topics.length, 0);

export default function CurriculumPage() {
  return (
    <div className="max-w-content mx-auto px-6 py-16">
      <div className="mb-12">
        <span className="section-label mb-4 inline-block">Curriculum</span>
        <h1
          className="text-primary-text mb-4"
          style={{
            fontSize: "clamp(28px, 4vw, 44px)",
            fontWeight: 510,
            lineHeight: 1.1,
            letterSpacing: "-1.5px",
          }}
        >
          AP Precalculus Curriculum
        </h1>
        <p className="text-secondary-text text-lg max-w-2xl">
          {units.length} units, {lessonCount} lessons aligned with the College Board curriculum.
        </p>
        <p className="mt-2 text-sm">You need a student account to open published lessons.</p>
      </div>

      <div className="space-y-8">
        {units.map((unit) => (
          <div key={unit.unit} className="card-surface p-6">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span
                className="flex items-center justify-center w-8 h-8 rounded-standard text-sm font-semibold text-white shrink-0"
                style={{ backgroundColor: "#5e6ad2" }}
              >
                {unit.unit}
              </span>
              <h2 className="text-primary-text" style={{ fontSize: "20px", fontWeight: 510 }}>
                {unit.title}
              </h2>
              <span className="text-muted-text text-sm font-mono ml-auto">
                {unit.topics.length} lessons
              </span>
            </div>
            <p className="text-secondary-text text-sm mb-4 leading-relaxed">
              {unit.examStatus === "not-assessed-on-ap-exam"
                ? "Unit 4 is not assessed on the AP Exam."
                : "This unit is assessed on the AP Exam."}
            </p>
            <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {unit.topics.map((topic) => (
                <Link
                  href={`/student/lessons/${topic.id}`}
                  key={topic.id}
                  prefetch={false}
                  className="text-sm text-primary-text py-3 px-2 rounded-standard underline underline-offset-4 hover:bg-surface-light"
                >
                  {topic.id} {topic.title}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
