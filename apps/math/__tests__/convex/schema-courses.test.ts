import { expect, it } from "vitest";
import schema from "@/convex/schema";

it("indexes courses and preserves legacy classes, lessons and practice variants during rollout", () => {
  const { courses, classes, lessons, practice_variants, competency_standards } = schema.tables;
  expect(courses.validator.fields).toMatchObject({
    courseKey: { kind: "string", isOptional: "required" },
    title: { kind: "string" },
    sequence: { kind: "float64" },
    isActive: { kind: "boolean" },
    createdAt: { kind: "float64" },
    updatedAt: { kind: "float64" },
  });
  for (const table of [classes, lessons, practice_variants]) {
    expect(table.validator.fields).toMatchObject({
      courseKey: { kind: "string", isOptional: "optional" },
    });
  }
  expect(classes.validator.fields.academicYear.isOptional).toBe("optional");
  expect(competency_standards.validator.fields).not.toHaveProperty("courseKey");
  function check(table: object, indexDescriptor: string, ...fields: string[]) {
    expect(Reflect.get(table, "indexes")).toContainEqual(
      expect.objectContaining({ indexDescriptor, fields }),
    );
  }
  check(courses, "by_courseKey", "courseKey");
  check(classes, "by_course", "courseKey");
  check(lessons, "by_course_and_slug", "courseKey", "slug");
  check(lessons, "by_course_unit_order", "courseKey", "unitNumber", "orderIndex");
  check(practice_variants, "by_course_and_variantKey", "courseKey", "variantKey");
  check(competency_standards, "by_code", "code");
});
