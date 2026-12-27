import source from "../../../curriculum/im2/lessons.json";
import paper from "../../../curriculum/im2/independent-paper.json";
import { exploreDirections, mixedExercises } from "../../../lib/courses/im2/student-directions";
import type { CourseLesson } from "../integrated";
import type { PhaseType } from "../types";
import { module1LessonStandards } from "./seed_im2_module_1_standards";
import { module2LessonStandards } from "./seed_im2_module_2_standards";
import { module3LessonStandards } from "./seed_im2_module_3_standards";
import { module4LessonStandards } from "./seed_im2_module_4_standards";
import { module5LessonStandards } from "./seed_im2_module_5_standards";
import { module6LessonStandards } from "./seed_im2_module_6_standards";
import { module7LessonStandards } from "./seed_im2_module_7_standards";
import { module8LessonStandards } from "./seed_im2_module_8_standards";
import { module9LessonStandards } from "./seed_im2_module_9_standards";
import { module10LessonStandards } from "./seed_im2_module_10_standards";
import { module11LessonStandards } from "./seed_im2_module_11_standards";
import { module12LessonStandards } from "./seed_im2_module_12_standards";
import { module13LessonStandards } from "./seed_im2_module_13_standards";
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
];
function independentText(prompt: string, markdown: string) {
  return `**Work on paper. Show your reasoning.**\n\n${prompt}\n\n${markdown}`;
}

function lessonText(
  lesson: (typeof source)[number],
  original: (typeof source)[number]["phases"][number],
) {
  if (original.phaseType === "explore") return exploreDirections(original.markdown);
  if (lesson.slug === "module-1-lesson-4" && original.title === "Example 1")
    return (
      "**Diagram for Problems 1 to 5**\n\n" +
      "Points X, T, W and V lie on a line in that order. Point U is above the line. " +
      "Triangle TUW has angles 2 at T, 3 at U and 1 at W. " +
      "Triangle WUV has angles 4 at W, 5 at U and 6 at V. Angle 7 is angle XTU.\n\n" +
      original.markdown
    );
  if (original.phaseType === "independent_practice") {
    const task = paper[lesson.slug as keyof typeof paper];
    const exercises = mixedExercises(lesson.unitNumber, lesson.orderIndex, original.markdown);
    const diagrams =
      lesson.slug === "module-1-lesson-4"
        ? "**Problem 21.** Each square shares one side with the triangle. " +
          "Squares 1 and 3 meet at the 47° angle. Squares 2 and 3 meet at the 54° angle.\n\n" +
          "**Problems 22 to 27.** Call the left, top, right and bottom vertices A, B, C and D. " +
          "Point O lies between A and C on the horizontal line. " +
          "Triangle ABC has angles 5 at A, 4 at B and 6 at C. Its exterior angles are 2 at A, 1 at B and 7 at C. " +
          "Triangle AOD has angles 10 at A, 12 at O and 11 at D. Triangle COD has angles 9 at C, 13 at O and 14 at D. " +
          "Triangle ACD has exterior angles 3 at A and 8 at C.\n\n" +
          "**Problem 39.** Call the top left and top right vertices A and B. Call the bottom left and bottom right vertices C and D. " +
          "AB is 17 cm, AC is 12 cm and BC is 11 cm. CD is 8 cm and BD is 10 cm. " +
          "Triangle ABC has angles 1 at A, 2 at B and 3 at C. Triangle CBD has angles 4 at C, 5 at B and 6 at D.\n\n"
        : "";
    return independentText(task.prompt, diagrams + exercises);
  }
  return original.markdown;
}

export const lessons: CourseLesson[] = source.map((lesson) => ({
  ...lesson,
  phases: lesson.phases.map((phase) => ({
    title: phase.title,
    phaseType: phase.phaseType as PhaseType,
    sections: [lessonText(lesson, phase)],
  })),
}));
