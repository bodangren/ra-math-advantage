import { lessons as module1 } from "./seed_module_1_lessons";
import { lessonsData as module2 } from "./seed_module_2_lessons";
import { lessonsData as module3 } from "./seed_module_3_lessons";
import { LESSONS as module4 } from "./seed_module_4_lessons";
import { lessons as module5 } from "./seed_module_5_lessons";
import { lessons as module6 } from "./seed_module_6_lessons";
import { lessonsData as module7 } from "./seed_module_7_lessons";
import { lessonsData as module8 } from "./seed_module_8_lessons";
import { LESSONS as module9 } from "./seed_module_9_lessons";
import { lessonsData as module10 } from "./seed_module_10_lessons";
import { lessonsData as module11 } from "./seed_module_11_lessons";
import { lessonsData as module12 } from "./seed_module_12_lessons";
import { lessonsData as module13 } from "./seed_module_13_lessons";
import { lessons as module14, getPhaseData } from "./seed_module_14_lessons";
import directions from "../../../curriculum/im1/lesson-instructions.json";
import practice from "../../../curriculum/im1/lesson-practice.json";
import type { CourseLesson } from "../integrated";
import { module1LessonStandards } from "./seed_im1_module_1_standards";
import { module2LessonStandards } from "./seed_im1_module_2_standards";
import { module3LessonStandards } from "./seed_im1_module_3_standards";
import { module4LessonStandards } from "./seed_im1_module_4_standards";
import { module5LessonStandards } from "./seed_im1_module_5_standards";
import { module6LessonStandards } from "./seed_im1_module_6_standards";
import { module7LessonStandards } from "./seed_im1_module_7_standards";
import { module8LessonStandards } from "./seed_im1_module_8_standards";
import { module9LessonStandards } from "./seed_im1_module_9_standards";
import { module10LessonStandards } from "./seed_im1_module_10_standards";
import { module11LessonStandards } from "./seed_im1_module_11_standards";
import { module12LessonStandards } from "./seed_im1_module_12_standards";
import { module13LessonStandards } from "./seed_im1_module_13_standards";
import { module14LessonStandards } from "./seed_im1_module_14_standards";
export { standards } from "./seed_standards";
export const links = [
  ...module1LessonStandards,
  ...module2LessonStandards,
  ...module3LessonStandards,
  ...module4LessonStandards,
  ...module5LessonStandards,
  ...module6LessonStandards,
  ...module7LessonStandards,
  ...module8LessonStandards,
  ...module9LessonStandards,
  ...module10LessonStandards,
  ...module11LessonStandards,
  ...module12LessonStandards,
  ...module13LessonStandards,
  ...module14LessonStandards,
];
const correctedLessons = [
  ...module1.map((lesson) => ({ ...lesson, unitNumber: 1 })),
  ...module2.map((lesson) => ({ ...lesson, unitNumber: 2 })),
  ...module3.map((lesson) => ({ ...lesson, unitNumber: 3 })),
  ...module4.map((lesson) => ({
    ...lesson,
    phases: lesson.phases.map((phase, i) => ({ ...phase, phaseNumber: i + 1 })),
    unitNumber: 4,
  })),
  ...module5
    .map(({ phaseData, ...lesson }) => ({ ...lesson, phases: phaseData }))
    .map((lesson) => ({ ...lesson, unitNumber: 5 })),
  ...module6.map((lesson) => ({ ...lesson, unitNumber: 6 })),
  ...module7.map((lesson) => ({ ...lesson, unitNumber: 7 })),
  ...module8.map((lesson) => ({ ...lesson, unitNumber: 8 })),
  ...module9.map((lesson) => ({ ...lesson, unitNumber: 9 })),
  ...module10.map((lesson) => ({ ...lesson, unitNumber: 10 })),
  ...module11.map((lesson) => ({ ...lesson, unitNumber: 11 })),
  ...module12.map((lesson) => ({ ...lesson, unitNumber: 12 })),
  ...module13.map((lesson) => ({ ...lesson, unitNumber: 13 })),
  ...module14
    .map((lesson) => ({ ...lesson, phases: getPhaseData(lesson.slug) }))
    .map((lesson) => ({ ...lesson, unitNumber: 14 })),
];

export const lessons: CourseLesson[] = correctedLessons.map((lesson) => {
  const instructions: Record<string, string> | undefined =
    directions[lesson.slug as keyof typeof directions];
  const task = practice[lesson.slug as keyof typeof practice];
  if (!task || task.title !== lesson.title)
    throw new Error("IM1 practice does not match " + lesson.slug);
  const phases: CourseLesson["phases"] = lesson.phases
    .map((phase) => ({
      title: phase.title,
      phaseType: phase.phaseType,
      estimatedMinutes: phase.estimatedMinutes,
      sections: phase.sections
        .map((section) => {
          const markdown =
            phase.sections.length === 1
              ? (instructions?.[phase.phaseNumber] ?? section.content.markdown)
              : section.content.markdown;
          return markdown
            .split(/^## Review Notes[ \t]*$/m, 1)[0]
            .replace(/^> Review Note:[^\n]*\n?/gm, "")
            .trim();
        })
        .filter(Boolean),
    }))
    .filter((p) => p.sections.length > 0);
  phases.push({
    title: "Work on paper",
    phaseType: "independent_practice",
    sections: [task.paper.prompt],
  });
  return {
    slug: lesson.slug,
    title: lesson.title,
    description: lesson.description,
    orderIndex: lesson.orderIndex,
    unitNumber: lesson.unitNumber,
    phases,
  };
});
