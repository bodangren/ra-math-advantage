import { internalMutation } from "../_generated/server";
import { seedLessonStandards, type LessonStandardLink } from "./lesson_standards";

const module6LessonStandards: LessonStandardLink[] = [
  {
    lessonSlug: "module-6-lesson-1",
    standardCode: "7.G.B.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-2",
    standardCode: "7.G.B.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-2",
    standardCode: "8.G.B.7",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-3",
    standardCode: "7.G.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-3",
    standardCode: "G-C.B.5",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-3",
    standardCode: "G-MG.A.1",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-4",
    standardCode: "7.G.B.6",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-4",
    standardCode: "G-MG.A.1",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-5",
    standardCode: "G-GMD.B.4",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-6",
    standardCode: "G-GMD.A.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-6",
    standardCode: "7.G.B.6",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-7",
    standardCode: "G-GMD.A.3",
    isPrimary: true,
  },
  {
    lessonSlug: "module-6-lesson-8",
    standardCode: "7.G.B.6",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-8",
    standardCode: "G-MG.A.1",
    isPrimary: false,
  },
  {
    lessonSlug: "module-6-lesson-9",
    standardCode: "G-MG.A.2",
    isPrimary: true,
  },
];

export const seedModule6LessonStandards = internalMutation({
  args: {},
  handler: (ctx) => seedLessonStandards(ctx, 6, module6LessonStandards),
});
