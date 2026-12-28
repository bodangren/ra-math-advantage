import { submitTopic11TeacherSubmission } from "@/convex/precalc/learningEvidence";
import {
  createTopic11DailySubmission,
  PRECALCULUS_PILOT_ACTIVITY_ID,
  PRECALCULUS_PILOT_COMPONENT_KEY,
  PRECALCULUS_PILOT_GRADING_CONFIG,
  PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_PILOT_INDEPENDENT_GRADING_CONFIG,
  PRECALCULUS_TOPIC_11_SOURCE_COMPONENT_KEY,
} from "@/convex/precalc/activities";
import {
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

export function topic11Db() {
  const activities = [
    {
      _id: "source-activity",
      stableActivityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
      componentKey: PRECALCULUS_TOPIC_11_SOURCE_COMPONENT_KEY,
      props: { nodeId: PRECALCULUS_PILOT_NODE_ID, mode: "worked_example", source: "teacher_led" },
      displayName: "Topic 1.1: Identify Graph Intervals with Your Teacher",
      description:
        "Worked-example source activity for classifying increasing, decreasing, and constant intervals.",
      createdAt: 1,
      gradingConfig: { variantSeed: 0 },
      approval: { status: "approved", reviewedAt: 1 },
    },
    {
      _id: "guided-activity",
      stableActivityId: PRECALCULUS_PILOT_ACTIVITY_ID,
      componentKey: PRECALCULUS_PILOT_COMPONENT_KEY,
      displayName: "Mastery Advantage: Identify Graph Intervals",
      description: "Classify the increasing, decreasing, and constant intervals from a graph.",
      props: { nodeId: PRECALCULUS_PILOT_NODE_ID, mode: "guided_practice" },
      gradingConfig: PRECALCULUS_PILOT_GRADING_CONFIG,
      approval: { status: "approved", reviewedAt: 1 },
    },
    {
      _id: "independent-activity",
      stableActivityId: PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
      componentKey: PRECALCULUS_PILOT_COMPONENT_KEY,
      displayName: "Independent Practice: Classify Graph Intervals",
      description:
        "Classify the increasing, decreasing, and constant intervals from a generated graph.",
      props: { nodeId: PRECALCULUS_PILOT_NODE_ID, mode: "independent_practice" },
      gradingConfig: PRECALCULUS_PILOT_INDEPENDENT_GRADING_CONFIG,
      approval: { status: "approved", reviewedAt: 1 },
    },
  ];
  const rows: Record<string, Array<Record<string, any>>> = {
    profiles: [
      { _id: "teacher", username: "teacher", role: "teacher", organizationId: "org" },
      { _id: "student", username: "student", role: "student", organizationId: "org" },
    ],
    auth_credentials: [
      {
        _id: "teacher-credential",
        profileId: "teacher",
        username: "teacher",
        role: "teacher",
        organizationId: "org",
        isActive: true,
      },
      {
        _id: "student-credential",
        profileId: "student",
        username: "student",
        role: "student",
        organizationId: "org",
        isActive: true,
      },
    ],
    classes: [{ _id: "class", courseKey: "precalc", teacherId: "teacher", archived: false }],
    class_enrollments: [
      {
        _id: "enrollment",
        classId: "class",
        studentId: "student",
        status: "active",
        enrolledAt: 1,
      },
    ],
    lessons: [{ _id: "lesson", courseKey: "precalc", unitNumber: 1, orderIndex: 1 }],
    class_lessons: [{ _id: "assignment", classId: "class", lessonId: "lesson", assignedAt: 1 }],
    lesson_versions: [
      { _id: "lesson-version", lessonId: "lesson", version: 2, status: "published", createdAt: 1 },
    ],
    phase_versions: [
      {
        _id: "phase",
        lessonVersionId: "lesson-version",
        createdAt: 1,
        phaseNumber: 4,
        phaseType: "worked_example",
      },
    ],
    phase_sections: [
      {
        _id: "section",
        phaseVersionId: "phase",
        sectionType: "activity",
        sequenceOrder: 2,
        createdAt: 1,
        content: {
          activityId: "source-activity",
          componentKey: PRECALCULUS_TOPIC_11_SOURCE_COMPONENT_KEY,
        },
      },
    ],
    activities,
    activity_submissions: [],
    learning_evidence: [],
    learning_evidence_receipts: [],
    srs_cards: [],
    srs_review_log: [],
  };
  const query = (table: string) => {
    let selected = [...(rows[table] ?? [])];
    let direction = "asc";
    const index = {
      eq(field: string, value: unknown) {
        selected = selected.filter((row) => row[field] === value);
        return index;
      },
      lte(field: string, value: unknown) {
        selected = selected.filter((row) =>
          typeof value === "string" ? row[field] <= value : Number(row[field]) <= Number(value),
        );
        return index;
      },
    };
    const ordered = () => (direction === "desc" ? [...selected].reverse() : [...selected]);
    const result = {
      async *[Symbol.asyncIterator]() {
        yield* ordered();
      },
      unique: async () => {
        if (selected.length > 1) throw new Error("Query is not unique");
        return selected[0] ?? null;
      },
      collect: async () => ordered(),
      first: async () => ordered()[0] ?? null,
      take: async (limit: number) => ordered().slice(0, limit),
      paginate: async ({ cursor, numItems }: { cursor: string | null; numItems: number }) => {
        const start = cursor === null ? 0 : Number(cursor);
        const page = ordered().slice(start, start + numItems);
        const next = start + page.length;
        return { page, continueCursor: String(next), isDone: next >= selected.length };
      },
      order(next: string) {
        direction = next;
        return result;
      },
    };
    return {
      withIndex: (_name: string, configure: (value: typeof index) => unknown) => {
        configure?.(index);
        if (_name === "by_student_and_due")
          selected.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
        if (_name === "by_course_unit_order")
          selected.sort((a, b) => a.unitNumber - b.unitNumber || a.orderIndex - b.orderIndex);
        if (_name === "by_lesson_and_version") selected.sort((a, b) => a.version - b.version);
        if (_name === "by_user_activity_attempt_ordinal")
          selected.sort(
            (a, b) => (a.attemptOrdinal ?? -Infinity) - (b.attemptOrdinal ?? -Infinity),
          );
        return result;
      },
    };
  };
  const get = async (...args: unknown[]) =>
    Object.values(rows)
      .flat()
      .find((row) => row._id === args.at(-1)) ?? null;
  const insert = async (table: string, value: Record<string, unknown>) => {
    const target = rows[table] ?? (rows[table] = []);
    const id = `${table}:${target.length + 1}`;
    target.push({ _id: id, ...value });
    return id;
  };
  const patch = async (...args: unknown[]) => {
    const row = Object.values(rows)
      .flat()
      .find((candidate) => candidate._id === args.at(-2));
    if (!row) throw new Error(`Missing row ${String(args.at(-2))}`);
    Object.assign(row, args.at(-1));
  };
  return { ctx: { db: { query, get, insert, patch } }, rows };
}

export async function confirmTopic11({ ctx }: ReturnType<typeof topic11Db>) {
  const handler = (value: unknown) =>
    Reflect.get(value as object, "_handler") as (context: any, args: any) => Promise<any>;
  const worked = await handler(createTopic11DailySubmission)(ctx, {
    userId: "student",
    activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
    idempotencyKey: "worked-key",
    submissionData: {
      contractVersion: "practice.v1",
      activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
      mode: "worked_example",
      status: "submitted",
      answers: {},
      parts: [],
    },
  });
  const teacherArgs = {
    teacherId: "teacher",
    learnerId: "student",
    classId: "class",
    submissionId: worked.submissionId,
  };

  const confirmation = await handler(submitTopic11TeacherSubmission)(ctx, teacherArgs);
  return { teacherArgs, confirmation };
}
