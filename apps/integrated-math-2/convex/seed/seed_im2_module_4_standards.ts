import { internalMutation } from "../_generated/server";
import { seedLessonStandards, type LessonStandardLink } from "./lesson_standards";

const module4LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-4-lesson-1",
    standardCode: "G-SRT.B.5",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-1",
    standardCode: "G-SRT.B.4",
    isPrimary: false,
  },
  {
    lessonSlug: "module-4-lesson-2",
    standardCode: "8.G.B.7",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-2",
    standardCode: "8.G.B.6",
    isPrimary: false,
  },
  {
    lessonSlug: "module-4-lesson-3",
    standardCode: "8.G.B.8",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-3",
    standardCode: "8.G.B.7",
    isPrimary: false,
  },
  {
    lessonSlug: "module-4-lesson-4",
    standardCode: "8.G.B.7",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-4",
    standardCode: "G-SRT.C.6",
    isPrimary: false,
  },
  {
    lessonSlug: "module-4-lesson-5",
    standardCode: "G-SRT.C.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-5",
    standardCode: "G-SRT.C.7",
    isPrimary: false,
  },
  {
    lessonSlug: "module-4-lesson-6",
    standardCode: "G-SRT.C.8",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-6",
    standardCode: "G-MG.A.1",
    isPrimary: false,
  },
  {
    lessonSlug: "module-4-lesson-7",
    standardCode: "G-SRT.D.11",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-8",
    standardCode: "G-SRT.D.11",
    isPrimary: true,
  },
  {
    lessonSlug: "module-4-lesson-8",
    standardCode: "G-MG.A.1",
    isPrimary: false,
  },
];

export const seedModule4LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, 4, module4LessonStandards),
});
