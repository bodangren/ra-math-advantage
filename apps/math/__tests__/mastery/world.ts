/**
 * The shared school for the student scenarios of the Mastery Advantage foundation.
 * The real Convex handlers run on an in-memory database that reads the real schema indexes.
 * The real seeds supply the content. Do not write a row here that a submit function can write.
 */
import { getFunctionName } from "convex/server";
import { vi } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import schema from "@/convex/schema";
import { submitActivity } from "@/convex/activities";
import { submit as submitCheckpoint } from "@/convex/integrated";
import { createParentLink } from "@/convex/parent/links";
import { submitTransferPractice } from "@/convex/precalc/course";
import { transferTask } from "@/convex/precalc/transferPractice";
import { assignLessonToClass } from "@/convex/teacher/lessonAssignment";
import { seedCourse } from "@/convex/lib/courses";
import im1Lessons from "@/curriculum/im1/lesson-practice.json";
import im2Questions from "@/curriculum/im2/questions.json";
import { lesson11TableInputs } from "@/lib/activities/lesson-1-1-practice";
import { authoredPractice } from "@/lib/activities/server-grading";
import { gradeCheckpoint } from "@/lib/courses/checkpoints";
import { independentPracticeFor } from "@/lib/courses/independent";

type Row = Record<string, any>;
export type Course = "im1" | "im2" | "im3" | "precalc";
export type Student = "Ana" | "Ben";

/** Sets the clock to day n of the course at 09:00 school time (day 0 is Monday, 4 January 2027). */
export function at(day: number, minute = 0) {
  vi.setSystemTime(Date.UTC(2027, 0, 4 + day, 14, minute));
}

const read = (row: Row, path: string) => path.split(".").reduce((v: any, key) => v?.[key], row);
// Convex sorts a missing field before each value.
const compare = (a: any, b: any) =>
  a === b ? 0 : a === undefined ? -1 : b === undefined || a > b ? 1 : -1;
const tests: Record<string, (order: number) => boolean> = {
  eq: (n) => n === 0,
  neq: (n) => n !== 0,
  lt: (n) => n < 0,
  lte: (n) => n <= 0,
  gt: (n) => n > 0,
  gte: (n) => n >= 0,
};

function database() {
  const rows: Record<string, Row[]> = {};
  let count = 0;
  const table = (name: string) => {
    if (!Object.hasOwn(schema.tables, name)) throw new Error("Unknown table " + name);
    return (rows[name] ??= []);
  };
  const find = (id: string) => table(id.split("|")[0]).find((row) => row._id === id);
  const existing = (id: string) => {
    const row = find(id);
    if (!row) throw new Error("Missing row " + id);
    return row;
  };
  const write = (row: Row, fields: Row) => {
    for (const [key, value] of Object.entries(fields))
      if (value === undefined) delete row[key];
      else row[key] = structuredClone(value);
  };

  function query(name: string) {
    let fields: string[] = [];
    let descending = false;
    const filters: ((row: Row) => boolean)[] = [];
    const list = () => {
      const found = table(name).filter((row) => filters.every((test) => test(row)));
      found.sort((a, b) => {
        for (const key of [...fields, "_creationTime"]) {
          const order = compare(read(a, key), read(b, key));
          if (order) return descending ? -order : order;
        }
        return 0;
      });
      return structuredClone(found);
    };
    const value = (item: any, row: Row) => (typeof item === "function" ? item(row) : item);
    const chain: any = {
      withIndex(index: string, build?: (range: any) => unknown) {
        const indexes: { indexDescriptor: string; fields: string[] }[] = (
          schema.tables as unknown as Row
        )[name][" indexes"]();
        const match = indexes.find((item) => item.indexDescriptor === index);
        if (!match) throw new Error(`Unknown index ${name}.${index}`);
        fields = match.fields;
        const range: any = {};
        for (const [name, test] of Object.entries(tests))
          range[name] = (field: string, to: unknown) => {
            if (![...fields, "_creationTime"].includes(field))
              throw new Error(`Field ${field} is not in the index ${index}`);
            filters.push((row) => test(compare(read(row, field), to)));
            return range;
          };
        build?.(range);
        return chain;
      },
      order(direction: string) {
        descending = direction === "desc";
        return chain;
      },
      filter(build: (q: any) => any) {
        const q: any = {
          field: (path: string) => (row: Row) => read(row, path),
          and:
            (...all: any[]) =>
            (row: Row) =>
              all.every((item) => value(item, row)),
          or:
            (...any: any[]) =>
            (row: Row) =>
              any.some((item) => value(item, row)),
        };
        for (const [name, test] of Object.entries(tests))
          q[name] = (a: unknown, b: unknown) => (row: Row) =>
            test(compare(value(a, row), value(b, row)));
        filters.push(build(q));
        return chain;
      },
      collect: async () => list(),
      take: async (limit: number) => list().slice(0, limit),
      first: async () => list()[0] ?? null,
      unique: async () => {
        const found = list();
        if (found.length > 1) throw new Error(`Query on ${name} is not unique`);
        return found[0] ?? null;
      },
      paginate: async ({ cursor, numItems }: { cursor: string | null; numItems: number }) => {
        const end = Number(cursor ?? 0) + numItems;
        const found = list();
        return {
          page: found.slice(end - numItems, end),
          isDone: end >= found.length,
          continueCursor: String(end),
        };
      },
      async *[Symbol.asyncIterator]() {
        yield* list();
      },
    };
    return chain;
  }

  // Each function accepts the ID alone, or the table name and then the ID.
  const db = {
    query,
    normalizeId: (name: string, id: string) => (id.split("|")[0] === name ? id : null),
    get: async (...ids: string[]) => structuredClone(find(ids.at(-1)!) ?? null),
    insert: async (name: string, fields: Row) => {
      const row: Row = { _id: `${name}|${++count}`, _creationTime: Date.now() + count / 1e6 };
      write(row, fields);
      table(name).push(row);
      return row._id;
    },
    patch: async (...args: any[]) => write(existing(args.at(-2)), args.at(-1)),
    replace: async (...args: any[]) => {
      const row = existing(args.at(-2));
      for (const key of Object.keys(row)) if (!key.startsWith("_")) delete row[key];
      write(row, args.at(-1));
    },
    delete: async (...ids: string[]) => {
      const row = existing(ids.at(-1)!);
      const list = table(row._id.split("|")[0]);
      list.splice(list.indexOf(row), 1);
    },
  };
  return { db, rows, table };
}

type Practice = NonNullable<ReturnType<typeof independentPracticeFor>>;

/** The correct work for each part of a lesson exercise, with the named parts or all parts wrong. */
function entries(practice: Practice, wrong: boolean | string[]) {
  if (practice.probabilitySimulation) throw new Error("This helper cannot answer a simulation.");
  const work: Row = {};
  const { graph, quadraticTable, familyRegression } = practice;
  if (graph?.expectedPoints) work.plot = graph.expectedPoints;
  if (familyRegression) work["model-family"] = familyRegression.expectedFamily;
  if (quadraticTable) {
    const { a, b, c } = quadraticTable;
    const offsets = [1, 2];
    const inputs = lesson11TableInputs(-b / (2 * a), offsets);
    const table = inputs.map((x) => a * x ** 2 + b * x + c);
    const plot = inputs.map((x, i) => ({ x, y: table[i] }));
    Object.assign(work, { offsets, inputs, table, plot });
  }
  const isWrong = (id: string) => (Array.isArray(wrong) ? wrong.includes(id) : wrong);
  for (const id of Object.keys(work)) if (isWrong(id)) delete work[id];
  for (const { id, answer, options, reviewText } of practice.fields) {
    const key = Array.isArray(answer) ? answer[0] : answer;
    const correct =
      typeof key !== "object"
        ? String(key)
        : "polynomial" in key
          ? key.polynomial
          : String(key.value);
    if (reviewText) work[id] = "My work is on paper.";
    else work[id] = isWrong(id) ? (options?.find((text) => text !== correct) ?? "987") : correct;
  }
  return work;
}

/** Finds a correct entry with the real grader. Some checkpoints accept a fraction only. */
function checkpointKey(course: "im1" | "im2", slug: string) {
  const answer = Number(
    course === "im1"
      ? im1Lessons[slug as keyof typeof im1Lessons].checkpoint.answer
      : im2Questions[slug as keyof typeof im2Questions].answer,
  );
  const forms = Array.from({ length: 625 }, (_, i) => `${Math.round(answer * (i + 1))}/${i + 1}`);
  const key = [String(answer), ...forms].find((text) => {
    try {
      return gradeCheckpoint(course, slug, "checkpoint", text).correct;
    } catch {
      return false;
    }
  });
  if (!key) throw new Error(`No key for ${course} ${slug}`);
  return key;
}

export type AnswerOptions = {
  /** True misses each part. A list misses only the parts with these IDs. */
  wrong?: boolean | string[];
  /** The number of hints that the browser reports for each field. */
  hints?: number;
  mode?: "guided" | "independent";
};

/** Two students, their teacher and their parent, in one class for each course. */
export async function world() {
  const { db, rows, table } = database();
  const jobs: { fn: unknown; args: unknown }[] = [];
  const ctx: any = { db };
  // Accepts a function reference, a Convex function, an exported handler or "module:function".
  const run = async (target: unknown, args: Row = {}): Promise<any> => {
    let fn: any = target;
    if (typeof target !== "function") {
      const path = typeof target === "string" ? target : getFunctionName(target as never);
      const [file, name] = path.split(":");
      fn = (await import(/* @vite-ignore */ `../../convex/${file}.ts`))[name];
      if (!fn) throw new Error("Unknown function " + path);
    }
    return (Reflect.get(fn, "_handler") ?? fn)(ctx, structuredClone(args));
  };
  Object.assign(ctx, { runQuery: run, runMutation: run, runAction: run });
  ctx.scheduler = {
    runAfter: async (_delay: number, fn: unknown, args: Row) => {
      jobs.push({ fn, args: structuredClone(args) });
    },
  };
  /** Runs the stored jobs in order. Returns the result of each job. */
  const runJobs = async () => {
    const results = [];
    for (let job = jobs.shift(); job; job = jobs.shift())
      results.push(await run(job.fn, job.args as Row));
    return results;
  };

  const now = Date.now();
  const dates = { createdAt: now, updatedAt: now };
  const organizationId = await db.insert("organizations", {
    name: "School",
    slug: "school",
    ...dates,
  });
  const person = async (username: string, role: string) => {
    const account = { username, role, organizationId, ...dates };
    const profileId = await db.insert("profiles", { ...account, displayName: username });
    await db.insert("auth_credentials", {
      ...account,
      profileId,
      isActive: true,
      passwordHash: "x",
      passwordSalt: "x",
      passwordHashIterations: 1,
    });
    return profileId;
  };
  const teacher = await person("Teacher", "teacher");
  const parent = await person("Parent", "parent");
  const students = { Ana: await person("Ana", "student"), Ben: await person("Ben", "student") };
  for (const studentProfileId of Object.values(students))
    await run(createParentLink, {
      callerProfileId: teacher,
      parentProfileId: parent,
      studentProfileId,
    });
  const classes = {} as Record<Course, string>;
  for (const courseKey of ["im1", "im2", "im3", "precalc"] as const) {
    await seedCourse(ctx, courseKey);
    const classId = await db.insert("classes", {
      teacherId: teacher,
      name: courseKey,
      courseKey,
      archived: false,
      ...dates,
    });
    classes[courseKey] = classId;
    for (const studentId of Object.values(students))
      await db.insert("class_enrollments", {
        classId,
        studentId,
        status: "active",
        enrolledAt: now,
        ...dates,
      });
  }

  const ready = new Map<string, Promise<void>>();
  const once = (key: string, load: () => Promise<void>) => {
    if (!ready.has(key)) ready.set(key, load());
    return ready.get(key)!;
  };
  /** Runs the real seed of one lesson one time and assigns the lesson to the class. */
  const lesson = (courseKey: Course, number: string) =>
    once(`${courseKey} ${number}`, async () => {
      const [unit, order] = number.split(".").map(Number);
      if (courseKey === "im1" || courseKey === "im2") {
        await once(
          courseKey,
          async () => void (await run("seed/integrated:prepare", { courseKey })),
        );
        await once(`${courseKey} module ${unit}`, async () => {
          await run("seed/integrated:load", { courseKey, unitNumber: unit });
        });
      } else {
        const folder = courseKey === "precalc" ? "seed/precalc/" : "seed/";
        const suffix = courseKey === "im3" && unit === 1 ? String(order) : `${unit}_${order}`;
        await run(`${folder}seed_lesson_${unit}_${order}:seedLesson${suffix}`);
        if (courseKey === "precalc")
          await once(
            courseKey,
            async () => void (await run("seed/precalc/index:seedTransferPractice")),
          );
      }
      const row = table("lessons").find(
        (item) =>
          item.courseKey === courseKey && item.unitNumber === unit && item.orderIndex === order,
      );
      if (!row) throw new Error(`Unknown lesson ${courseKey} ${number}`);
      await run(assignLessonToClass, {
        userId: teacher,
        classId: classes[courseKey],
        lessonId: row._id,
        courseKey,
      });
    });

  const attempts = (userId: string, activityId: string) =>
    table("activity_submissions").filter(
      (row) => row.userId === userId && row.activityId === activityId,
    );

  /**
   * Submits a lesson exercise through submitActivity and runs the jobs that it schedules.
   * IM3 needs the example number. IM1 and IM2 have one exercise for each lesson.
   */
  const answer = async (
    student: Student,
    courseKey: "im1" | "im2" | "im3",
    number: string,
    example = 0,
    { wrong = false, hints, mode = "independent" }: AnswerOptions = {},
  ) => {
    await lesson(courseKey, number);
    const im3 = courseKey === "im3";
    const stableActivityId = `math.${courseKey}.lesson.${number}.${im3 ? `example-${example}.` : ""}${mode}`;
    const practice = im3
      ? authoredPractice(number, example, mode)
      : independentPracticeFor(stableActivityId);
    const activity = table("activities").find((row) => row.stableActivityId === stableActivityId);
    if (!practice || !activity) throw new Error("Unknown exercise " + stableActivityId);
    const userId = students[student];
    const attemptNumber = attempts(userId, activity._id).length + 1;
    const answers = entries(practice, wrong);
    const { submissionId, score, maxScore } = await run(submitActivity, {
      userId,
      activityId: activity._id,
      idempotencyKey: `${stableActivityId} ${attemptNumber}`,
      submissionData: buildPracticeSubmissionEnvelope({
        activityId: activity._id,
        mode: `${mode}_practice`,
        attemptNumber,
        answers,
        parts: Object.entries(answers).map(([partId, rawAnswer]) => ({
          partId,
          rawAnswer,
          ...(hints && !practice.fields.find(({ id }) => id === partId)?.reviewText
            ? { hintsUsed: hints }
            : {}),
        })),
      }),
    });
    return { submissionId, score, maxScore, jobs: await runJobs() };
  };

  /** Submits the first or the next checkpoint answer. Returns the saved result. */
  const checkpoint = async (
    student: Student,
    courseKey: "im1" | "im2",
    number: string,
    { wrong = false }: { wrong?: boolean } = {},
  ) => {
    await lesson(courseKey, number);
    const lessonSlug = `module-${number.replace(".", "-lesson-")}`;
    const activity = table("activities").find(
      (row) => row.stableActivityId === `math.${courseKey}.lesson.${number}.checkpoint`,
    )!;
    const profileId = students[student];
    const state = await run(submitCheckpoint, {
      profileId,
      courseKey,
      lessonSlug,
      ordinal: attempts(profileId, activity._id).length,
      prompt: (activity.props as { prompt: string }).prompt,
      answer: wrong ? "987/1" : checkpointKey(courseKey, lessonSlug),
    });
    const { _id: submissionId, score, maxScore } = attempts(profileId, activity._id).at(-1)!;
    return { submissionId, score, maxScore, stage: state.stage, jobs: await runJobs() };
  };

  /** Submits the next question of an AP Precalculus skill check. Rows are in curriculum/precalc/skill-checks. */
  const skillCheck = async (
    student: Student,
    topic: string,
    row: number,
    { wrong = false }: { wrong?: boolean } = {},
  ) => {
    await lesson("precalc", topic);
    const learnerId = students[student];
    const activity = table("activities").find(
      (item) => item.componentKey === "precalculus-transfer" && item.props.row === row,
    )!;
    const attempt = attempts(learnerId, activity._id).length + 1;
    const answers = Object.fromEntries(
      transferTask(row, attempt).parts.map(({ id, answer: key, choices }) => [
        id,
        !wrong ? String(key) : (choices?.find((text) => text !== key) ?? String(Number(key) + 1)),
      ]),
    );
    const saved = await run(submitTransferPractice, {
      learnerId,
      row,
      attempt,
      version: 1,
      answers,
    });
    if (!saved) throw new Error(`Skill check ${row} was not saved`);
    const { submissionId, score, maxScore } = saved;
    return { submissionId, score, maxScore, jobs: await runJobs() };
  };

  return {
    ctx,
    rows,
    jobs,
    run,
    runJobs,
    teacher,
    parent,
    students,
    classes,
    lesson,
    answer,
    checkpoint,
    skillCheck,
  };
}
