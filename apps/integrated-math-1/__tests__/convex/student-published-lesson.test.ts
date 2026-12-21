import { describe, expect, it } from "vitest";
import { canReviewAssessments } from "@/convex/teacher";
import { getPublishedLesson } from "@/convex/student";

const slug = "module-1-lesson-1";
type Row = Record<string, unknown>;

function setup(role = "student") {
  const identity = { username: "reader", role, organizationId: "school" };
  const rows: Record<string, Row[]> = {
    activities: [],
    profiles: [{ _id: "user", ...identity }],
    auth_credentials: [{ profileId: "user", ...identity, isActive: true }],
    lessons: [{ _id: "lesson", slug, title: "Original title" }],
    lesson_versions: [
      { _id: "old", lessonId: "lesson", version: 1, status: "published", title: "Old" },
      { _id: "draft", lessonId: "lesson", version: 3, status: "draft", title: "Draft" },
      { _id: "v2", lessonId: "lesson", version: 2, status: "published", title: "Expressions" },
    ],
    phase_versions: [
      { _id: "two", lessonVersionId: "v2", phaseNumber: 2, title: "Learn" },
      { _id: "hidden", lessonVersionId: "draft", phaseNumber: 1, title: "Draft" },
      {
        _id: "one",
        lessonVersionId: "v2",
        phaseNumber: 1,
        title: "Explore",
        metadata: { notes: "Private" },
      },
      { _id: "three", lessonVersionId: "v2", phaseNumber: 3, title: "Activity only" },
    ],
    phase_sections: [
      {
        phaseVersionId: "one",
        sequenceOrder: 2,
        sectionType: "text",
        content: { markdown: "Then group.", notes: "Private" },
      },
      {
        phaseVersionId: "one",
        sequenceOrder: 1,
        sectionType: "text",
        content: { markdown: "Read **sum**." },
      },
      {
        phaseVersionId: "two",
        sequenceOrder: 1,
        sectionType: "text",
        content: { markdown: "Add." },
      },
      {
        phaseVersionId: "two",
        sequenceOrder: 2,
        sectionType: "callout",
        content: { markdown: "Staff notes" },
      },
      {
        phaseVersionId: "three",
        sequenceOrder: 1,
        sectionType: "activity",
        content: { markdown: "Hidden", props: { answer: 42 } },
      },
      {
        phaseVersionId: "hidden",
        sequenceOrder: 1,
        sectionType: "text",
        content: { markdown: "Unpublished" },
      },
    ],
    competency_standards: [
      { _id: "a", code: "6.EE.A.2", description: "Read expressions.", isActive: true },
      { _id: "b", code: "6.EE.A.1", description: "Evaluate expressions.", isActive: true },
      { _id: "c", code: "A-SSE.A.1", description: "Inactive", isActive: false },
      { _id: "d", code: "STAFF", description: "Private", isActive: true },
      { _id: "e", code: "6.EE.A.3", description: "Other version", isActive: true },
    ],
    lesson_standards: [
      { lessonVersionId: "v2", standardId: "b", isPrimary: false },
      { lessonVersionId: "v2", standardId: "a", isPrimary: true },
      { lessonVersionId: "v2", standardId: "c", isPrimary: true },
      { lessonVersionId: "v2", standardId: "d", isPrimary: true },
      { lessonVersionId: "old", standardId: "e", isPrimary: true },
    ],
  };
  // Only indexed, bounded reads are available to the handler.
  const db = {
    get: async (id: string) =>
      Object.values(rows)
        .flat()
        .find((row) => row._id === id) ?? null,
    query: (table: string) => ({
      withIndex: (index: string, select: (q: unknown) => void) => {
        let found = [...rows[table]];
        const q = {
          eq(field: string, value: unknown) {
            found = found.filter((row) => row[field] === value);
            return q;
          },
        };
        select(q);
        const field = {
          by_lesson_and_version: "version",
          by_lesson_version_and_phase: "phaseNumber",
          by_phase_version_and_sequence: "sequenceOrder",
        }[index];
        if (field) found.sort((a, b) => Number(a[field]) - Number(b[field]));
        const result = {
          order(direction: string) {
            if (direction === "desc") found.reverse();
            return result;
          },
          take: async (limit: number) => found.slice(0, limit),
        };
        return result;
      },
    }),
  };
  const read = (lessonSlug = slug) =>
    (
      getPublishedLesson as unknown as {
        _handler: (
          ctx: { db: typeof db },
          args: { userId: string; slug: string },
        ) => Promise<unknown>;
      }
    )._handler({ db }, { userId: "user", slug: lessonSlug });
  const review = (changes: Row = {}) =>
    (
      canReviewAssessments as unknown as {
        _handler: (ctx: { db: typeof db }, args: Row) => Promise<boolean>;
      }
    )._handler({ db }, { userId: "user", ...identity, ...changes });
  return { rows, read, review };
}

describe("published IM1 lesson notes", () => {
  it.each(["student", "teacher", "admin"])(
    "returns only ordered published notes and linked active standards for a %s",
    async (role) => {
      expect(await setup(role).read()).toEqual({
        title: "Expressions",
        version: 2,
        staff: role !== "student",
        phases: [
          { phaseNumber: 1, title: "Explore", sections: ["Read **sum**.", "Then group."] },
          { phaseNumber: 2, title: "Learn", sections: ["Add."] },
        ],
        standards: [
          { code: "6.EE.A.2", description: "Read expressions.", isPrimary: true },
          { code: "6.EE.A.1", description: "Evaluate expressions.", isPrimary: false },
        ],
      });
    },
  );

  it.each([
    { isActive: false },
    { role: "admin" },
    { profileId: "other" },
    { organizationId: "other" },
    { username: "other" },
  ])("refuses an inactive or mismatched credential %j", async (change) => {
    const { rows, read } = setup();
    Object.assign(rows.auth_credentials[0], change);
    expect(await read()).toBeNull();
  });

  it("refuses an unsupported role even with matching credentials", async () => {
    expect(await setup("guest").read()).toBeNull();
  });

  it.each([
    "profiles",
    "auth_credentials",
    "lessons",
    "lesson_versions",
    "phase_versions",
    "phase_sections",
  ])("requires %s", async (table) => {
    const { rows, read } = setup();
    rows[table] = [];
    expect(await read()).toBeNull();
  });

  it.each([
    "module-0-lesson-1",
    "module-1-lesson-0",
    "module-01-lesson-1",
    "module-1-lesson-1/notes",
    "../module-1-lesson-1",
  ])("rejects invalid stored slug %s", async (bad) => {
    const { rows, read } = setup();
    rows.lessons[0].slug = bad;
    expect(await read(bad)).toBeNull();
  });

  it.each([
    ["auth_credentials", 0],
    ["lessons", 0],
    ["lesson_versions", 2],
    ["phase_versions", 0],
    ["phase_sections", 0],
    ["lesson_standards", 0],
  ] as const)("rejects ambiguous %s", async (table, index) => {
    const { rows, read } = setup();
    rows[table].push({ ...rows[table][index], _id: "duplicate" });
    expect(await read()).toBeNull();
  });

  it("shows the notes even if no standards are linked", async () => {
    const { rows, read } = setup();
    rows.lesson_standards = [];
    expect(await read()).toMatchObject({ title: "Expressions", standards: [] });
  });

  it("never falls back to an old version or exposes non-text content", async () => {
    const { rows, read } = setup();
    rows.phase_sections[0].content = { markdown: "  " };
    rows.phase_sections[1].content = { markdown: 42 };
    rows.phase_sections[2].content = null;
    expect(await read()).toBeNull();
    rows.lesson_versions = rows.lesson_versions.filter((row) => row.status === "draft");
    expect(await read()).toBeNull();
  });

  it("does not return part of an oversized phase", async () => {
    const { rows, read } = setup();
    for (let sequenceOrder = 3; sequenceOrder <= 33; sequenceOrder++) {
      rows.phase_sections.push({ ...rows.phase_sections[0], sequenceOrder });
    }
    expect(await read()).toBeNull();
  });
});

it("omits editorial review blocks while preserving exercises, step text and instructional review", async () => {
  const { rows, read } = setup();
  rows.phase_sections[0].content = {
    markdown: "## Mixed Exercises\n\nFind the slope.\n\n## Review Notes\n\n* Image missing.",
  };
  rows.phase_sections[1].content = {
    markdown: "## Mixed Review with Structure\n\nStep 1\n> Review Note: inspect image.\nStep 2",
  };
  rows.phase_sections[2].content = { markdown: "## Review Notes\n\n* A diagram needs checking." };
  expect(await read()).toMatchObject({
    phases: [
      {
        phaseNumber: 1,
        sections: [
          "## Mixed Review with Structure\n\nStep 1\nStep 2",
          "## Mixed Exercises\n\nFind the slope.",
        ],
      },
    ],
  });
});

it("hides a superseded code on the original edition without creating a replacement link or changing the stored role", async () => {
  const { rows, read } = setup();
  rows.lesson_versions.splice(0, 1);
  Object.assign(rows.lesson_versions[1], { version: 1, title: "Numerical Expressions" });
  const result = await read();
  expect(result).toMatchObject({ version: 1, standards: [{ code: "6.EE.A.1", isPrimary: false }] });
  expect(rows.lesson_standards[1].isPrimary).toBe(true);
  rows.lesson_standards.splice(0, 1);
  expect(await read()).toMatchObject({ version: 1, standards: [] });
});
it("cannot promote a supporting standard to a primary standard from a stale database flag", async () => {
  const { rows, read } = setup();
  rows.lesson_versions.splice(0, 1);
  Object.assign(rows.lesson_versions[1], { version: 1, title: "Line Segments" });
  rows.lessons[0].slug = "module-10-lesson-3";
  rows.competency_standards[0].code = "A-REI.B.3";
  expect(await read("module-10-lesson-3")).toMatchObject({
    standards: [{ code: "A-REI.B.3", isPrimary: false }],
  });
});

describe("IM1 draft test access", () => {
  it.each(["teacher", "admin"])("allows a current %s account only", async (role) => {
    const { rows, review } = setup(role);
    expect(await review()).toBe(true);
    for (const change of [
      { role: "student" },
      { role: role === "teacher" ? "admin" : "teacher" },
      { username: "renamed" },
      { organizationId: "different" },
      { userId: "missing" },
    ]) {
      expect(await review(change)).toBe(false);
    }
    const credential = rows.auth_credentials[0];
    rows.auth_credentials.push({ ...credential });
    expect(await review()).toBe(false);
    rows.auth_credentials.pop();
    credential.isActive = false;
    expect(await review()).toBe(false);
  });
  it("denies a student even with an old teacher session", async () => {
    const { review } = setup();
    expect(await review()).toBe(false);
    expect(await review({ role: "teacher" })).toBe(false);
  });
});
