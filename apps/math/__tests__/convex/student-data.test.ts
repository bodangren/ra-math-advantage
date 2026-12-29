// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { Id } from "@/convex/_generated/dataModel";
import type { MutationCtx } from "@/convex/_generated/server";
import {
  deleteStudentHandler,
  exportRecordsHandler,
  exportStudentHandler,
} from "@/convex/studentData";

const first = "first" as Id<"profiles">;
const second = "second" as Id<"profiles">;
const tables = {
  studentId: [
    "class_enrollments",
    "parent_links",
    "student_competency",
    "precalc_teacher_ratings",
    "student_spreadsheet_responses",
    "activity_completions",
    "srs_cards",
    "srs_review_log",
    "srs_sessions",
    "skill_answers",
    "placement_results",
    "student_misconception_state",
  ],
  userId: [
    "student_progress",
    "activity_submissions",
    "study_sessions",
    "im3_skill_attempts",
    "prerequisite_attempts",
    "practice_test_results",
    "term_mastery",
    "due_reviews",
    "study_preferences",
    "chatbot_rate_limits",
  ],
  learnerId: ["lesson_responses", "learning_evidence", "learning_evidence_receipts"],
};
type Row = { _id: string } & Record<string, unknown>;
function fixture() {
  const data: Record<string, Row[]> = {
    profiles: [],
    auth_credentials: [],
    login_attempts: [],
    roster_imports: [
      {
        _id: "shared-import",
        classId: "section",
        importedAt: 1,
        createdStudentIds: [first, second, first],
        errors: [{ message: "private-import" }],
      },
    ],
    classes: [{ _id: "section", teacherId: "teacher" }],
  };
  for (const id of [first, second]) {
    const username = id + "-alias";
    data.profiles.push({
      _id: id,
      username,
      organizationId: "school",
      role: "student",
      createdAt: 1,
      updatedAt: 2,
      metadata: { temporaryPassword: "private-profile" },
    });
    data.auth_credentials.push({
      _id: "cred-" + id,
      profileId: id,
      username,
      role: "student",
      organizationId: "school",
      passwordHash: "private-hash",
      passwordSalt: "private-salt",
    });
    data.login_attempts.push({ _id: "login-" + id, username });
    for (const [field, names] of Object.entries(tables)) {
      for (const name of names) (data[name] ??= []).push({ _id: name + "-" + id, [field]: id });
    }
    for (const course of ["im1", "im2", "im3", "precalc"]) {
      data.activity_submissions.push({
        _id: course + "-" + id,
        userId: id,
        activityId: course + "-question",
        score: 1,
        submissionData: { answers: { x: 12 }, artifact: { accessToken: "private-token" } },
      });
    }
    data.parent_links.at(-1)!.metadata = { code: "private-link" };
    data.learning_evidence_receipts.at(-1)!.submissionId = "precalc-" + id;
    data.srs_review_log.at(-1)!.cardId = "srs_cards-" + id;
    data.study_preferences.at(-1)!.preferences = {
      contrast: "high",
      nested: [{ api_key: "private-key" }],
    };
  }
  data.profiles.push({ _id: "teacher", username: "staff", role: "teacher" });
  for (const row of Object.values(data).flat()) row._creationTime = 1;
  let writes = 0;
  const db = {
    get: async (table: string, id: string) => data[table].find((row) => row._id === id) ?? null,
    query(table: string) {
      let rows = data[table];
      const chain = {
        eq(field: string, value: unknown) {
          rows = rows.filter((row) => row[field] === value);
          return chain;
        },
        withIndex(
          _name: string,
          where?: (q: { eq(field: string, value: unknown): unknown }) => unknown,
        ) {
          where?.(chain);
          return chain;
        },
        take: async (n: number) => rows.slice(0, n),
        async *[Symbol.asyncIterator]() {
          yield* rows;
        },
        paginate: async ({ cursor, numItems }: { cursor: string | null; numItems: number }) => {
          const end = Number(cursor ?? 0) + numItems;
          return {
            page: rows.slice(end - numItems, end),
            isDone: end >= rows.length,
            continueCursor: String(end),
          };
        },
        unique: async () => {
          if (rows.length > 1) throw Error("duplicate");
          return rows[0] ?? null;
        },
      };
      return chain;
    },
    async delete(table: string, id: string) {
      writes++;
      data[table].splice(
        data[table].findIndex((row) => row._id === id),
        1,
      );
    },
    async patch(table: string, id: string, patch: object) {
      writes++;
      Object.assign(
        data[table].find((row) => row._id === id)!,
        patch,
      );
    },
  };
  return { ctx: { db } as unknown as MutationCtx, data, writes: () => writes };
}
const args = { studentId: first, confirmUsername: "first-alias" };
describe("operator access to one student", () => {
  it("includes each student ownership field in the current schema", () => {
    const schema = readFileSync("convex/schema.ts", "utf8");
    for (const [field, names] of Object.entries(tables)) {
      const actual = [...schema.matchAll(/^  (\w+): defineTable\(\{([\s\S]*?)^  \}\)/gm)]
        .filter(([, , body]) => body.includes("    " + field + ": "))
        .map(([, name]) => name);
      expect(actual.sort()).toEqual([...names].sort());
    }
  });
  it("exports only the selected student's four courses, including receipts, without authentication data", async () => {
    const { ctx, writes } = fixture();
    const exported = await exportStudentHandler(ctx, { studentId: first });
    expect(exported.profile).toMatchObject({ studentId: first, username: "first-alias" });
    expect(Object.keys(exported.records).sort()).toEqual(Object.values(tables).flat().sort());
    for (const rows of Object.values(exported.records)) expect(rows.length).toBeGreaterThan(0);
    expect(exported.records.activity_submissions.slice(1).map((row) => row.activityId)).toEqual([
      "im1-question",
      "im2-question",
      "im3-question",
      "precalc-question",
    ]);
    expect(JSON.stringify(exported)).not.toMatch(/"_(id|creationTime)":/);
    expect(exported.records.activity_submissions.at(-1)).toMatchObject({
      recordId: "precalc-first",
      score: 1,
      submissionData: { answers: { x: 12 } },
    });
    expect(exported.records.learning_evidence_receipts[0]).toMatchObject({
      submissionId: "precalc-first",
    });
    expect(exported.rosterImports).toEqual([{ classId: "section", importedAt: 1 }]);
    expect(JSON.stringify(exported)).not.toMatch(
      /second|private-|password|salt|credentials|token|api_key|login_attempts/i,
    );
    expect(writes()).toBe(0);
  });
  it("removes every owned row and only the selected ID from a shared import", async () => {
    const { ctx, data } = fixture();
    const expected = structuredClone(data);
    for (const [name, rows] of Object.entries(expected)) {
      if (name === "roster_imports") rows[0].createdStudentIds = [second];
      else expected[name] = rows.filter((row) => !row._id.endsWith(first));
    }
    const other = await exportStudentHandler(ctx, { studentId: second });
    await deleteStudentHandler(ctx, args);
    expect(data).toEqual(expected);
    expect(await exportStudentHandler(ctx, { studentId: second })).toEqual(other);
    await expect(exportStudentHandler(ctx, { studentId: first })).rejects.toThrow();
    await expect(deleteStudentHandler(ctx, args)).rejects.toThrow();
  });
  it("requires an existing student and an exact username before any change", async () => {
    const { ctx, writes, data } = fixture();
    for (const id of ["teacher", "missing"]) {
      const studentId = id as Id<"profiles">;
      await expect(exportStudentHandler(ctx, { studentId })).rejects.toThrow();
      await expect(
        deleteStudentHandler(ctx, { studentId, confirmUsername: "staff" }),
      ).rejects.toThrow();
    }
    for (const confirmUsername of ["", "first-alias ", "FIRST-ALIAS", "second-alias"]) {
      await expect(
        deleteStudentHandler(ctx, { studentId: first, confirmUsername }),
      ).rejects.toThrow();
    }
    data.auth_credentials[1].username = args.confirmUsername;
    await expect(deleteStudentHandler(ctx, args)).rejects.toThrow();
    expect(writes()).toBe(0);
  });
  it("exports and deletes a student with more rows than one transaction permits", async () => {
    const { ctx, data } = fixture();
    const answer = (_: unknown, i: number) => ({
      _id: "row" + i,
      _creationTime: i,
      studentId: first,
    });
    data.skill_answers.push(...Array.from({ length: 30_001 }, answer));
    const { records, more } = await exportStudentHandler(ctx, { studentId: first });
    expect(more).toEqual(["skill_answers"]);
    expect(records.skill_answers).toBeUndefined();
    const ids = new Set<unknown>();
    let cursor: string | null = null;
    do {
      const page = await exportRecordsHandler(ctx, {
        studentId: first,
        table: "skill_answers",
        cursor,
      });
      for (const row of page.rows) ids.add(row.recordId);
      cursor = page.cursor;
    } while (cursor !== null);
    expect(ids.size).toBe(30_002);

    expect(await deleteStudentHandler(ctx, args)).toBe("repeat");
    // The student cannot sign in after the first call.
    expect(data.auth_credentials.map((row) => row.profileId)).toEqual([second]);
    expect(await deleteStudentHandler(ctx, args)).toBe("repeat");
    expect(await deleteStudentHandler(ctx, args)).toBe("deleted");
    expect(JSON.stringify(data)).not.toContain('"' + first + '"');
  });
});

it("writes a private, exclusive export only for the requested ID and explicit deployment", async () => {
  const file = "../../scripts/export-student.mjs";
  const { writeStudentExport } = await import(file);
  const { ctx } = fixture();
  const { more, ...result } = await exportStudentHandler(ctx, { studentId: first });
  expect(more).toEqual([]);
  const run = vi.fn(() => JSON.stringify(result));
  const write = vi.fn();
  expect(() => writeStudentExport([first, "one.json"], run, write)).toThrow();
  expect(run).not.toHaveBeenCalled();
  writeStudentExport(["test-app-123", first, "one.json"], run, write);
  expect(run.mock.calls[0]).toEqual([
    "npx",
    [
      "--no-install",
      "convex",
      "run",
      "studentData:exportStudent",
      JSON.stringify({ studentId: first }),
      "--deployment-name",
      "test-app-123",
    ],
    expect.objectContaining({ encoding: "utf8" }),
  ]);
  expect(write).toHaveBeenCalledWith("one.json", expect.any(String), { flag: "wx", mode: 0o600 });
  expect(JSON.parse(write.mock.calls[0][1])).toEqual(JSON.parse(JSON.stringify(result)));
  expect(() => writeStudentExport(["test-app-123", second, "two.json"], run, write)).toThrow();
  expect(write).toHaveBeenCalledTimes(1);
});
