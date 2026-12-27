// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getTeacherLessonPreview } from "@/convex/teacher";
import { lesson16QuizPrivateProps } from "@/convex/lib/lesson_1_6_quiz";

const slug = "module-1-lesson-1";
function preview({
  courseKey = "im3",
  role = "teacher",
  deactivated = false,
  author,
  lessonIdentifier = slug,
  published = true,
  draft = true,
}: {
  courseKey?: string;
  role?: string;
  deactivated?: boolean;
  author?: string;
  lessonIdentifier?: string;
  published?: boolean;
  draft?: boolean;
} = {}) {
  const activities = [
    {
      _id: "plot",
      componentKey: "graphing-explorer",
      props: { equation: "y = x^2", variant: "plot_from_equation" },
    },
    {
      _id: "practice",
      componentKey: "lesson-1-1-practice",
      props: {
        title: "Graph a function",
        prompt: "Find the vertex.",
        graph: { instruction: "Mark the point." },
        fields: [{ label: "Direction", options: ["Up", "Down"], answer: "SECRET" }],
        solution: "SECRET",
      },
    },
    {
      _id: "rate",
      componentKey: "rate-of-change-calculator",
      props: {
        sourceType: "function",
        data: { expression: "f(x) = x + 3", solution: "SECRET" },
        interval: { start: 2, end: 6 },
      },
    },
    {
      _id: "model",
      componentKey: "fill-in-the-blank",
      props: {
        template: "The profit is {{blank:profit}} dollars.",
        blanks: [{ id: "profit", correctAnswer: "SECRET" }],
      },
    },
    {
      _id: "compare",
      componentKey: "graphing-explorer",
      props: {
        equation: "f(x) = x^2",
        comparisonEquation: "g(x) = 3x^2",
        comparisonQuestion: "Which curve is wider?",
        comparisonAnswer: "SECRET",
      },
    },
    { _id: "quiz", componentKey: "comprehension-quiz", props: lesson16QuizPrivateProps() },
  ];
  const tables: Record<string, Record<string, unknown>[]> = {
    profiles: [{ _id: "staff", role, metadata: { isDeactivated: deactivated } }],
    lessons: [
      {
        _id: "lesson",
        slug,
        title: "Old title",
        unitNumber: 1,
        orderIndex: 1,
        metadata: { authoringTeacherId: author },
      },
    ],
    lesson_versions: [
      ...(published
        ? [
            {
              _id: "v1",
              lessonId: "lesson",
              title: "Published title",
              status: "published",
              version: 1,
            },
          ]
        : []),
      ...(draft
        ? [{ _id: "v2", lessonId: "lesson", title: "Draft title", status: "draft", version: 2 }]
        : []),
    ],
    phase_versions: [
      { _id: "private", lessonVersionId: "v2", phaseNumber: 1, title: "SECRET" },
      {
        _id: "try",
        lessonVersionId: "v1",
        phaseNumber: 2,
        phaseType: "guided_practice",
        metadata: { lesson11Example: 1 },
        title: "Practice",
      },
      { _id: "explore", lessonVersionId: "v1", phaseNumber: 1, phaseType: "explore" },
    ],
    phase_sections: [
      ...[...activities, { _id: "missing", componentKey: "graphing-explorer" }].map(
        ({ _id, componentKey }, i) => ({
          _id: "s" + i,
          phaseVersionId: i ? "try" : "explore",
          sequenceOrder: i + 1,
          sectionType: "activity",
          content: { activityId: _id, componentKey, activityProps: { answer: "SECRET" } },
        }),
      ),
      {
        _id: "notes",
        phaseVersionId: "try",
        sequenceOrder: 1,
        sectionType: "text",
        content: { markdown: "Use $x^2$." },
      },
      {
        _id: "tip",
        phaseVersionId: "try",
        sequenceOrder: 8,
        sectionType: "callout",
        content: { markdown: "Check the scale." },
      },
    ],
    activities,
  };
  const db = {
    get: async (id: string) =>
      Object.values(tables)
        .flat()
        .find((row) => row._id === id) ?? null,
    normalizeId: (table: string, id: string) =>
      tables[table].some((row) => row._id === id) ? id : null,
    query: (table: string) => {
      let rows = tables[table].slice();
      const q = {
        field: (name: string) => name,
        eq: (name: string, value: unknown) => {
          rows = rows.filter((row) => row[name] === value);
          return q;
        },
      };
      const chain = {
        withIndex(_name: string, fn: (builder: typeof q) => void) {
          fn(q);
          return chain;
        },
        filter(fn: (builder: typeof q) => void) {
          fn(q);
          return chain;
        },
        order() {
          rows.reverse();
          return chain;
        },
        collect: async () => rows,
        first: async () => rows[0] ?? null,
        unique: async () => rows[0] ?? null,
      };
      return chain;
    },
  };
  return (getTeacherLessonPreview as any)._handler(
    { db },
    { userId: "staff", lessonIdentifier, courseKey },
  );
}

describe("read-only staff lesson preview", () => {
  it.each(["teacher", "admin"])(
    "shows the latest published edition with safe, ordered questions to an active %s",
    async (role) => {
      const result = await preview({ role });
      expect(result).toMatchObject({
        lessonTitle: "Published title",
        phases: [
          {
            title: "Explore",
            sections: [
              {
                sectionType: "text",
                content: { markdown: expect.stringContaining("At y = 4, do the two sides") },
              },
            ],
          },
          {
            title: "Practice",
            exampleNumber: 1,
            sections: [
              { sectionType: "text", content: { markdown: "Use $x^2$." } },
              {
                sectionType: "text",
                content: { markdown: expect.stringContaining("Find the vertex.") },
              },
              {
                sectionType: "text",
                content: { markdown: expect.stringContaining("f(x) = x + 3") },
              },
              {
                sectionType: "text",
                content: { markdown: expect.stringContaining("The profit is ___ dollars.") },
              },
              {
                sectionType: "text",
                content: { markdown: expect.stringContaining("Which curve is wider?") },
              },
              {
                sectionType: "text",
                content: {
                  markdown: expect.stringContaining("What does the discriminant tell you?"),
                },
              },
              {
                sectionType: "text",
                content: { markdown: expect.stringContaining("student lesson") },
              },
              { sectionType: "text", content: { markdown: "Check the scale." } },
            ],
          },
        ],
      });
      const output = JSON.stringify(result);
      for (const text of [
        "y = x^2",
        "y = 2x^2",
        "Direction",
        "f(x) = x^2",
        "g(x) = 3x^2",
        "Mark the point.",
        "Up",
        "Down",
        "The number and type of solutions",
        "Graph a function",
      ])
        expect(output).toContain(text);
      expect(output).not.toMatch(
        /Move slider|SECRET|correctAnswer|activityId|activityProps|Draft title/,
      );
    },
  );
  it("supports the owner's published edition by ID", async () => {
    expect(
      await preview({ lessonIdentifier: "lesson", author: "staff", draft: false }),
    ).toMatchObject({ lessonTitle: "Published title" });
  });
  it.each([
    { role: "student" },
    { deactivated: true },
    { author: "other", draft: false },
    { author: "staff" },
    { published: false },
    { lessonIdentifier: "unknown" },
    { lessonIdentifier: "quiz" },
  ])("hides unavailable lessons for %o", async (args) => {
    expect(await preview(args)).toBeNull();
  });
});

it("does not show a lesson from another course by ID or slug", async () => {
  for (const lessonIdentifier of [slug, "lesson"]) {
    expect(await preview({ courseKey: "im2", lessonIdentifier })).toBeNull();
  }
});
