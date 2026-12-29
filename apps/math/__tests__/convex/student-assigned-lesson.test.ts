import { expect, it, vi } from "vitest";
import {
  completePhase,
  getDashboardData,
  getLessonForChatbot,
  getLessonProgress,
  getNextLesson,
  isStudentActivelyEnrolled,
  isStudentEnrolledInClassForLesson,
  skipPhase,
} from "@/convex/student";
import { getAuthoredLessonForStudentHandler } from "@/convex/teacher/content_authoring";

type Row = Record<string, unknown>;
type Tables = Record<string, Row[]>;
const student = "student";
const lessonId = "custom";
const phaseArgs = { userId: student, lessonId, phaseNumber: 1, idempotencyKey: "key" };

function fixture() {
  const tables: Tables = {
    profiles: [
      { _id: student, role: "student", organizationId: "school" },
      { _id: "author", role: "teacher", organizationId: "school" },
    ],
    classes: [{ _id: "class", teacherId: "author", archived: false }],
    class_enrollments: [{ studentId: student, classId: "class", status: "active" }],
    class_lessons: [{ classId: "class", lessonId }],
    lessons: [
      {
        _id: lessonId,
        slug: "my-activity",
        title: "Real data",
        unitNumber: 0,
        orderIndex: 0,
        metadata: { authoringTeacherId: "author" },
      },
    ],
    lesson_versions: [
      { _id: "published", lessonId, version: 1, teacherId: "author", status: "published" },
    ],
    phase_versions: [
      { _id: "phase", lessonVersionId: "published", phaseType: "explore", phaseNumber: 1 },
    ],
    phase_sections: [],
    student_progress: [],
  };
  const db = {
    get: async (key: string, id?: string) =>
      (id ? tables[key] : Object.values(tables).flat()).find((row) => row._id === (id ?? key)) ??
      null,
    query: (table: string) => ({
      collect: async () => tables[table],
      withIndex(_name: string, configure: (index: unknown) => unknown) {
        let result = tables[table];
        const index = {
          eq(field: string, value: unknown) {
            result = result.filter((row) => row[field] === value);
            return index;
          },
          gte(field: string, value: number) {
            result = result.filter((row) => Number(row[field]) >= value);
            return index;
          },
        };
        configure(index);
        return {
          collect: async () => result,
          unique: async () => result[0] ?? null,
          first: async () => result[0] ?? null,
          order: () => [...result].reverse(),
          [Symbol.iterator]: () => result.values(),
        };
      },
    }),
    insert: vi.fn(),
  };
  const call = (endpoint: object, args: Row) => Reflect.get(endpoint, "_handler")({ db }, args);
  return {
    tables,
    db,
    dashboard: () => call(getDashboardData, { userId: student }),
    progress: (lessonIdentifier: string) =>
      call(getLessonProgress, { userId: student, lessonIdentifier }),
    complete: () => call(completePhase, { ...phaseArgs, timeSpent: 10 }),
    skip: () => call(skipPhase, { ...phaseArgs, lessonId: "my-activity" }),
    access: (id = lessonId) =>
      call(isStudentEnrolledInClassForLesson, { studentId: student, lessonId: id }),
    chatbot: (id = lessonId) =>
      call(getLessonForChatbot, { studentId: student, lessonIdentifier: id }),
    next: () => call(getNextLesson, { userId: student, unitNumber: 1, lessonNumber: 1 }),
    authored: () =>
      getAuthoredLessonForStudentHandler({ db } as never, { userId: student, lessonId } as never),
  };
}

it("allows active students to open and record their teacher's current assignment", async () => {
  const f = fixture();
  await expect(f.dashboard()).resolves.toMatchObject([
    { lessons: [{ id: lessonId, isAssigned: true, totalPhases: 1 }] },
  ]);
  for (const identifier of [lessonId, "my-activity"])
    await expect(f.progress(identifier)).resolves.toMatchObject({
      lessonTitle: "Real data",
      phases: [{ phaseId: "phase" }],
    });
  await expect(f.authored()).resolves.toMatchObject({ lessonVersionId: "published" });
  await expect(f.access()).resolves.toBe(true);
  await expect(f.chatbot()).resolves.toMatchObject({ lessonTitle: "Real data" });
  await expect(f.complete()).resolves.toMatchObject({ success: true });
  await expect(f.skip()).resolves.toMatchObject({ success: true });
});

it("offers the lesson helper for Guided work but omits Independent work and checkpoints", async () => {
  const f = fixture();
  for (const [i, phaseType] of [
    "guided_practice",
    "independent_practice",
    "assessment",
  ].entries()) {
    f.tables.phase_versions.push({
      _id: phaseType,
      lessonVersionId: "published",
      phaseType,
      phaseNumber: i + 2,
    });
  }
  await expect(f.chatbot()).resolves.toMatchObject({
    phases: [{ phaseNumber: 1 }, { phaseNumber: 2 }],
  });
});

it("checks course access for authored lessons on the dashboard and direct links", async () => {
  const { tables, db } = fixture();
  const args = { userId: student, courseKey: "im1" };
  const dashboard = () => Reflect.get(getDashboardData, "_handler")({ db }, args);
  const open = () =>
    Reflect.get(getLessonProgress, "_handler")({ db }, { ...args, lessonIdentifier: lessonId });
  const authored = () =>
    getAuthoredLessonForStudentHandler({ db } as never, { ...args, lessonId } as never);
  tables.lessons[0].courseKey = "im1";
  await expect(dashboard()).resolves.toEqual([]);
  await expect(open()).resolves.toBeNull();
  await expect(authored()).resolves.toBeNull();
  tables.classes[0].courseKey = "im1";
  await expect(dashboard()).resolves.toMatchObject([
    { lessons: [{ id: lessonId, isAssigned: true }] },
  ]);
  await expect(open()).resolves.toMatchObject({ lessonTitle: "Real data" });
  await expect(authored()).resolves.toMatchObject({ lessonVersionId: "published" });
});

const blocked: [string, (tables: Tables) => void][] = [
  [
    "assigned to a class in another course",
    (t) => {
      t.classes[0].courseKey = "im2";
    },
  ],
  [
    "unassigned",
    (t) => {
      t.class_lessons = [];
    },
  ],
  [
    "withdrawn",
    (t) => {
      t.class_enrollments[0].status = "withdrawn";
    },
  ],
  [
    "archived class",
    (t) => {
      t.classes[0].archived = true;
    },
  ],
  [
    "different class owner",
    (t) => {
      t.classes[0].teacherId = "other";
    },
  ],
  [
    "other school",
    (t) => {
      t.profiles[0].organizationId = "other";
    },
  ],
  [
    "inactive author",
    (t) => {
      t.profiles[1].metadata = { isDeactivated: true };
    },
  ],
  [
    "inactive student",
    (t) => {
      t.profiles[0].metadata = { isDeactivated: true };
    },
  ],
  [
    "no author",
    (t) => {
      t.lessons[0].metadata = {};
    },
  ],
  [
    "mismatched edition",
    (t) => {
      t.lesson_versions[0].teacherId = "other";
    },
  ],
  [
    "archived edition",
    (t) => {
      t.lesson_versions[0].status = "archived";
    },
  ],
  [
    "newer draft",
    (t) => {
      t.lesson_versions.push({
        ...t.lesson_versions[0],
        _id: "draft",
        version: 2,
        status: "draft",
      });
    },
  ],
  [
    "positive module with private edition only",
    (t) => {
      Object.assign(t.lessons[0], { unitNumber: 2, metadata: {} });
    },
  ],
];
it.each(blocked)("hides the assignment and refuses progress when %s", async (_label, change) => {
  const f = fixture();
  change(f.tables);
  await expect(f.dashboard()).resolves.toEqual([]);
  await expect(f.progress("my-activity")).resolves.toBeNull();
  await expect(f.progress(lessonId)).resolves.toBeNull();
  await expect(f.access()).resolves.toBe(false);
  await expect(f.authored()).resolves.toBeNull();
  await expect(f.chatbot()).resolves.toBeNull();
  await expect(f.complete()).rejects.toThrow("Lesson not found");
  await expect(f.skip()).rejects.toThrow("Lesson not found");
  expect(f.db.insert).not.toHaveBeenCalled();
});

it("keeps teacher materials out of next lesson suggestions in numbered modules", async () => {
  const f = fixture();
  f.tables.lessons[0].unitNumber = 2;
  await expect(f.next()).resolves.toBeNull();
  f.tables.lessons[0].metadata = {};
  await expect(f.next()).resolves.toBeNull();
});

it("does not send an archived teacher edition or an earlier publication to the chatbot", async () => {
  const f = fixture();
  f.tables.lesson_versions.push({
    ...f.tables.lesson_versions[0],
    _id: "retired",
    version: 2,
    status: "archived",
  });
  await expect(f.chatbot()).resolves.toBeNull();
});

it("keeps the shared publication available without enrollment despite later drafts or teacher editions", async () => {
  const f = fixture();
  Object.assign(f.tables.lessons[0], { unitNumber: 2, metadata: {} });
  f.tables.class_enrollments = [];
  f.tables.lesson_versions.unshift({
    _id: "shared",
    lessonId,
    status: "published",
    title: "Course edition",
    version: 0,
  });
  f.tables.lesson_versions.push({ _id: "draft", lessonId, status: "draft", version: 2 });
  f.tables.phase_versions.unshift({
    _id: "sharedPhase",
    lessonVersionId: "shared",
    phaseNumber: 1,
    phaseType: "explore",
  });
  await expect(f.next()).resolves.toMatchObject({ title: "Course edition" });
  f.tables.student_progress.push({ userId: student, phaseId: "sharedPhase", status: "completed" });
  await expect(f.dashboard()).resolves.toMatchObject([
    { lessons: [{ id: lessonId, title: "Course edition", completedPhases: 1 }] },
  ]);
  await expect(f.progress(lessonId)).resolves.toMatchObject({
    lessonTitle: "Course edition",
    phases: [{ phaseId: "sharedPhase" }],
  });
  await expect(f.next()).resolves.toBeNull();
  await expect(f.access()).resolves.toBe(false);
  await expect(f.chatbot()).resolves.toBeNull();
});

it("keeps shared work open but does not treat a former school's class as an active assignment", async () => {
  const f = fixture();
  Object.assign(f.tables.lessons[0], { unitNumber: 2, metadata: {} });
  delete f.tables.lesson_versions[0].teacherId;
  await expect(f.access()).resolves.toBe(true);
  f.tables.profiles[1].organizationId = "other";
  await expect(f.access()).resolves.toBe(false);
  const [unit] = await f.dashboard();
  expect(unit.lessons[0]).not.toHaveProperty("isAssigned");
  await expect(f.progress(lessonId)).resolves.toMatchObject({ phases: [{ phaseId: "phase" }] });
  await expect(f.complete()).resolves.toMatchObject({ success: true });
  await expect(f.skip()).resolves.toMatchObject({ success: true });
});

it("uses the assignment in the author's own active class when a student belongs to two classes", async () => {
  const f = fixture();
  f.tables.profiles.push({ _id: "other", role: "teacher", organizationId: "school" });
  f.tables.classes.unshift({ _id: "second", teacherId: "other", archived: false });
  f.tables.class_enrollments.unshift({ classId: "second", studentId: student, status: "active" });
  f.tables.class_lessons.unshift({ classId: "second", lessonId });
  await expect(f.progress(lessonId)).resolves.toMatchObject({ phases: [{ phaseId: "phase" }] });
  f.tables.classes[1].archived = true;
  await expect(f.progress(lessonId)).resolves.toBeNull();
  await expect(f.dashboard()).resolves.toEqual([]);
});

it("checks a lesson slug for Help and checks the assignment again when reading the lesson", async () => {
  const f = fixture();
  f.tables.lesson_versions[0].title = "Class edition";
  await expect(f.access("my-activity")).resolves.toBe(true);
  await expect(f.chatbot("my-activity")).resolves.toMatchObject({ lessonTitle: "Class edition" });
  await expect(f.progress("my-activity")).resolves.toMatchObject({ lessonTitle: "Class edition" });
  f.tables.class_lessons = [];
  await expect(f.chatbot("my-activity")).resolves.toBeNull();
  await expect(f.access("my-activity")).resolves.toBe(false);
});

it("derives the course from an open, actively enrolled class", async () => {
  const { tables, db } = fixture();
  const active = (courseKey: string) =>
    Reflect.get(isStudentActivelyEnrolled, "_handler")({ db }, { studentId: student, courseKey });
  await expect(active("im3")).resolves.toBe(true);
  await expect(active("im1")).resolves.toBe(false);
  tables.classes[0].courseKey = "im1";
  await expect(active("im1")).resolves.toBe(true);
  await expect(active("im3")).resolves.toBe(false);
  tables.classes[0].archived = true;
  await expect(active("im1")).resolves.toBe(false);
  tables.classes[0].archived = false;
  tables.class_enrollments[0].status = "withdrawn";
  await expect(active("im1")).resolves.toBe(false);
});
it("reads a repeated lesson slug only in the requested course, including by document ID", async () => {
  const { tables, db } = fixture();
  const slug = "module-2-lesson-1";
  tables.lessons = ["im1", "im2", "im3", "precalc"].map((courseKey) => ({
    _id: "id-" + courseKey,
    courseKey,
    title: courseKey,
    slug,
    unitNumber: 2,
    orderIndex: 1,
  }));
  const open = (courseKey: string, lessonIdentifier = slug) =>
    Reflect.get(getLessonProgress, "_handler")(
      { db },
      { userId: student, courseKey, lessonIdentifier },
    );
  await expect(open("im3")).resolves.toMatchObject({ lessonTitle: "im3" });
  await expect(open("im2")).resolves.toMatchObject({ lessonTitle: "im2" });
  await expect(open("im1", "id-im3")).resolves.toBeNull();
  await expect(open("xyz")).resolves.toBeNull();
});

it("keeps the lesson ID and existing progress when an IM3 class predates course keys", async () => {
  const { tables, db } = fixture();
  tables.student_progress.push({
    userId: student,
    phaseId: "phase",
    status: "completed",
    updatedAt: 5,
  });
  const open = (courseKey: string) =>
    Reflect.get(getLessonProgress, "_handler")(
      { db },
      { userId: student, courseKey, lessonIdentifier: "my-activity" },
    );
  await expect(open("im1")).resolves.toBeNull();
  await expect(open("im3")).resolves.toMatchObject({
    lessonTitle: "Real data",
    phases: [{ status: "completed" }],
  });
  expect(tables.lessons[0]._id).toBe(lessonId);
  expect(db.insert).not.toHaveBeenCalled();
});

it("limits the dashboard and next lesson to the selected course", async () => {
  const { tables, db } = fixture();
  Object.assign(tables.lessons[0], {
    courseKey: "im1",
    unitNumber: 2,
    orderIndex: 1,
    metadata: {},
  });
  delete tables.lesson_versions[0].teacherId;
  const rows = (courseKey: string) =>
    Reflect.get(getDashboardData, "_handler")({ db }, { userId: student, courseKey });
  const next = (courseKey: string) =>
    Reflect.get(getNextLesson, "_handler")(
      { db },
      { userId: student, courseKey, unitNumber: 1, lessonNumber: 1 },
    );
  expect(await rows("im3")).toEqual([]);
  expect(await rows("other")).toEqual([]);
  expect(await rows("im1")).toHaveLength(1);
  expect(await next("im3")).toBeNull();
  expect(await next("im1")).toMatchObject({ slug: "my-activity" });
});

it("returns one course card per authorized enrollment in the same school", async () => {
  const { listCourseAccess } = await import("@/convex/auth");
  const { listActiveCourses } = await import("@/convex/public");
  const { tables, db } = fixture();
  tables.courses = [
    { courseKey: "im3", isActive: true },
    { courseKey: "im2", isActive: false },
    { courseKey: "bogus", isActive: true },
  ];
  tables.auth_credentials = tables.profiles.map((p) => ({
    profileId: p._id,
    role: p.role,
    username: p._id,
    organizationId: "school",
    isActive: true,
  }));
  for (const p of tables.profiles) p.username = p._id;
  const cards = (profileId = student) =>
    Reflect.get(listCourseAccess, "_handler")({ db }, { profileId });
  expect(await Reflect.get(listActiveCourses, "_handler")({ db }, {})).toEqual(["im3"]);
  const active = [{ courseKey: "im3", status: "active" }];
  expect(await cards("author")).toEqual(active);
  expect(await cards()).toEqual(active);
  tables.class_enrollments.unshift({ studentId: student, classId: "class", status: "completed" });
  expect(await cards()).toEqual(active);
  tables.class_enrollments.pop();
  expect(await cards()).toEqual([{ courseKey: "im3", status: "completed" }]);
  tables.classes[0].archived = true;
  expect(await cards("author")).toEqual([]);
  tables.classes[0].archived = false;
  tables.profiles[1].organizationId = "former";
  expect(await cards()).toEqual([]);
  tables.profiles[1].organizationId = "school";
  tables.courses[0].isActive = false;
  expect(await cards()).toEqual([]);
  tables.courses[0].isActive = true;
  tables.auth_credentials[0].isActive = false;
  expect(await cards()).toEqual([]);
});

it("suggests only an assigned lesson after an Integrated Math 2 lesson", async () => {
  const { tables, db } = fixture();
  tables.classes[0].courseKey = "im2";
  tables.lessons = [1, 2, 3].map((orderIndex) => ({
    _id: "l" + orderIndex,
    courseKey: "im2",
    slug: "module-1-lesson-" + orderIndex,
    title: "Lesson",
    unitNumber: 1,
    orderIndex,
  }));
  tables.lesson_versions = tables.lessons.map(({ _id }) => ({
    _id: "v" + _id,
    lessonId: _id,
    version: 2,
    status: "published",
  }));
  tables.phase_versions = tables.lesson_versions.map(({ _id }) => ({
    _id: "p" + _id,
    lessonVersionId: _id,
    phaseType: "learn",
    phaseNumber: 1,
  }));
  tables.class_lessons = [{ classId: "class", lessonId: "l3" }];
  const next = () =>
    Reflect.get(getNextLesson, "_handler")(
      { db },
      { userId: student, courseKey: "im2", unitNumber: 1, lessonNumber: 1 },
    );
  await expect(next()).resolves.toMatchObject({ slug: "module-1-lesson-3" });
  tables.class_lessons = [];
  await expect(next()).resolves.toBeNull();
});

it("reads only the current editions of the selected course for the dashboard", async () => {
  const { tables, db } = fixture();
  const lesson = (courseKey: string) => ({
    _id: courseKey,
    courseKey,
    slug: "module-1-lesson-1",
    title: courseKey,
    unitNumber: 1,
    orderIndex: 1,
  });
  const version = (lessonId: string, number: number) => ({
    _id: lessonId + number,
    lessonId,
    version: number,
    status: "published",
  });
  const phase = (lessonVersionId: string) => ({
    _id: "phase-" + lessonVersionId,
    lessonVersionId,
    phaseType: "learn",
    phaseNumber: 1,
  });
  tables.lessons = [lesson("im1"), lesson("im2")];
  tables.lesson_versions = [version("im1", 1), version("im1", 2), version("im2", 2)];
  tables.phase_versions = ["im11", "im12", "im22"].map(phase);
  const seen: string[] = [];
  const query = db.query;
  db.query = (table) => {
    const source = query(table);
    return {
      collect: async () => {
        throw new Error("Read of the whole table: " + table);
      },
      withIndex(name, configure) {
        const result = source.withIndex(name, configure);
        const collect = async () => {
          const rows = await result.collect();
          if (table === "phase_versions") seen.push(...rows.map((row) => String(row._id)));
          return rows;
        };
        return { ...result, collect };
      },
    };
  };
  await expect(
    Reflect.get(getDashboardData, "_handler")({ db }, { userId: student, courseKey: "im1" }),
  ).resolves.toMatchObject([{ lessons: [{ id: "im1", totalPhases: 1 }] }]);
  expect(seen).toEqual(["phase-im12"]);
});
