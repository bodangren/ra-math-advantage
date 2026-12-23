# Implementation Plan: Bus Math UI Blockers

Track: `ui-blockers-bus-math_20261224`. Type: bug.
Specification: [spec.md](./spec.md).
Workflow: `measure/workflow.md`.

Write the failing test first in each task. Record the commit sha on the task line when the task is complete.
A `- New files:` line names files that do not exist at the start. The builder adds each created file to the `- Paths:` line.

## Phase 1: Lesson 1.7 submit, visible links and button text

- [ ] BMP-1: Lesson 1.7 guided practice cannot be submitted. Write the failing test, then fix it.
  - Test in `apps/bus-math-v2/__tests__/curriculum/published-manifest.test.ts`: each required activity with `autoGrade: true` has a scorer.
- [ ] BMS-36: Header links, footer links and "Sign in" are invisible. Write the failing test, then fix it.
  - Tests: the source line is in `globals.css`, and the signed-out link of `UserMenu` has a text color class. Put the second test in `apps/bus-math-v2/__tests__/components/user-menu.test.tsx`.
- [ ] BMS-37: Button text never wraps; Speed Round is 964 px wide on a phone. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/components/student/SpeedRoundGame.test.tsx`, `apps/bus-math-v2/__tests__/components/exercises/ComprehensionCheck.test.tsx` and `apps/bus-math-v2/__tests__/components/business-simulations/CashFlowChallenge.test.tsx`: the buttons have the wrap classes.
- Paths: apps/bus-math-v2/lib/curriculum/published-manifest.ts, apps/bus-math-v2/app/globals.css, packages/app-shell/src/components/UserMenu.tsx, apps/bus-math-v2/components/student/SpeedRoundGame.tsx, apps/bus-math-v2/components/activities/quiz/ComprehensionCheck.tsx, apps/bus-math-v2/components/activities/simulations/CashFlowChallenge.tsx, apps/bus-math-v2/components/student/LessonRenderer.tsx

## Phase 2: Fair answer checks and wrong answer marks

- [ ] BMP-2: Exact text grading marks correct answers as wrong. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/lib/assessments/scoring.test.ts` and `apps/bus-math-v2/__tests__/components/exercises/TieredAssessment.test.tsx`: the number form, the answer list, and the choice buttons.
- [ ] BMP-3: A student never learns which quiz answer was wrong. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/app/api/progress/assessment/route.test.ts`, `apps/bus-math-v2/__tests__/components/exercises/ComprehensionCheck.test.tsx` and `apps/bus-math-v2/__tests__/components/exercises/TieredAssessment.test.tsx`.
- Paths: apps/bus-math-v2/lib/assessments/scoring.ts, apps/bus-math-v2/lib/curriculum/generated/unit1-authored.ts, apps/bus-math-v2/lib/curriculum/published-manifest.ts, apps/bus-math-v2/components/activities/quiz/TieredAssessment.tsx, apps/bus-math-v2/components/activities/quiz/ComprehensionCheck.tsx, apps/bus-math-v2/components/activities/quiz/FillInTheBlank.tsx, apps/bus-math-v2/app/api/progress/assessment/route.ts

## Phase 3: Lesson end and failed phase save

- [ ] BMS-1: The end of a lesson has no next step. Write the failing test, then fix it.
  - Test in `apps/bus-math-v2/__tests__/components/student/LessonRendererNavigation.test.tsx`: after the last phase completes, the next lesson link shows.
- [ ] BMS-7: A failed phase save repeats without end; a teacher cannot go through a lesson. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/components/student/LessonRendererNavigation.test.tsx`, `apps/bus-math-v2/__tests__/components/lesson/LessonStepper.test.tsx` and `apps/bus-math-v2/__tests__/hooks/usePhaseCompletion.test.ts`.
- Paths: apps/bus-math-v2/components/student/LessonRenderer.tsx, apps/bus-math-v2/app/student/lesson/[lessonSlug]/page.tsx, apps/bus-math-v2/components/lesson/LessonStepper.tsx, apps/bus-math-v2/hooks/usePhaseProgress.ts, apps/bus-math-v2/hooks/usePhaseCompletion.ts

## Phase 4: Practice tests for units 5 to 8

- [ ] BMS-8: Practice tests for units 5-8 test topics that are not those units. Write the failing test, then fix it.
  - Test in `apps/bus-math-v2/__tests__/lib/practice-tests/question-banks.test.ts`: each lesson name in units 1 to 8 is a lesson title of that unit in the published manifest.
- Paths: apps/bus-math-v2/lib/practice-tests/question-banks.ts, apps/bus-math-v2/components/student/PracticeTestSelection.tsx

## Phase 5: First study cards and curriculum links

- [ ] BMS-2: Flashcards and SRS Review are always empty for a new student. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/components/student/FlashcardStudyFlow.integration.test.tsx`: a student with no study data sees a card, and a student with no unseen term and no due term sees the end text.
- [ ] BMS-3: The curriculum page does not link to any unit or lesson. Write the failing test, then fix it.
  - Test in `apps/bus-math-v2/__tests__/app/curriculum/page.test.tsx`: each lesson has one link.
- Paths: apps/bus-math-v2/components/student/BaseReviewSession.tsx, apps/bus-math-v2/convex/study.ts, apps/bus-math-v2/app/curriculum/page.tsx, apps/bus-math-v2/app/curriculum/CurriculumUnitCard.tsx

## Phase 6: Student page links and dark mode boxes

- [ ] BMT-1: A teacher cannot open the student page. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/components/teacher/TeacherDashboardContent.test.tsx`, `apps/bus-math-v2/__tests__/components/teacher/GradebookGrid.test.tsx`, `apps/bus-math-v2/__tests__/components/teacher/srs/StrugglingStudentsPanel.test.tsx` and `apps/bus-math-v2/__tests__/app/teacher/students/[studentId]/page.test.tsx`.
- [ ] BMP-30: Dark mode: account notes and peer critique questions have light text on light boxes. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/components/simulations/NotebookOrganizer.test.tsx` and `apps/bus-math-v2/__tests__/components/exercises/PeerCritiqueForm.test.tsx`: each box has theme colors or a dark variant.
- Paths: apps/bus-math-v2/components/teacher/TeacherDashboardContent.tsx, apps/bus-math-v2/components/teacher/GradebookGrid.tsx, apps/bus-math-v2/components/teacher/CourseOverviewGrid.tsx, apps/bus-math-v2/components/teacher/srs/StrugglingStudentsPanel.tsx, apps/bus-math-v2/app/teacher/students/[studentId]/page.tsx, apps/bus-math-v2/components/activities/simulations/NotebookOrganizer.tsx, apps/bus-math-v2/components/activities/quiz/PeerCritiqueForm.tsx

## Phase 7: Keyboard use of the study cards and the Matching Game

- [ ] BMP-5: Flashcards and SRS review do not work with a keyboard. Write the failing test, then fix it.
  - Test in `apps/bus-math-v2/__tests__/components/student/FlashcardPlayer.test.tsx`: the card is a button, and Enter shows the rating buttons.
- [ ] BMP-6: The Matching Game does not work with a keyboard and is tight on a phone. Write the failing test, then fix it.
  - Test in `apps/bus-math-v2/__tests__/components/student/MatchingGame.test.tsx`: each tile is a button with `aria-pressed`, and the keyboard can match a pair.
- Paths: apps/bus-math-v2/components/student/BaseReviewSession.tsx, apps/bus-math-v2/components/student/MatchingGame.tsx

## Phase 8: Safe teacher actions

- [ ] BMT-4: "Deactivate Student" has no confirmation and no undo. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/components/teacher/TeacherStudentActions.test.tsx` for the confirmation and the cancel, plus tests for the list and the query.
- [ ] BMT-5: Bulk import passwords can be lost with one key or click. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/components/teacher/TeacherBulkImportDialog.test.tsx` and `apps/bus-math-v2/__tests__/components/teacher/TeacherCreateStudentDialog.test.tsx`.
- [ ] BMT-18: "Bump Priority" forgets the selected topic and fails with the keyboard. Write the failing test, then fix it.
  - Tests in `apps/bus-math-v2/__tests__/components/teacher/srs/WeakFamiliesPanel.test.tsx` and `apps/bus-math-v2/__tests__/components/teacher/srs/TeacherSRSDashboardClient.test.tsx`.
- Paths: apps/bus-math-v2/components/teacher/TeacherStudentActions.tsx, apps/bus-math-v2/convex/teacher.ts, apps/bus-math-v2/app/teacher/gradebook/page.tsx, apps/bus-math-v2/components/teacher/TeacherBulkImportDialog.tsx, apps/bus-math-v2/components/teacher/TeacherCreateStudentDialog.tsx, apps/bus-math-v2/components/teacher/TeacherCredentialsSheet.tsx, apps/bus-math-v2/components/teacher/srs/TeacherSRSDashboardClient.tsx, apps/bus-math-v2/components/teacher/srs/WeakFamiliesPanel.tsx, apps/bus-math-v2/components/teacher/srs/BumpPriorityModal.tsx
- New files: one component for the list of deactivated students below `apps/bus-math-v2/components/teacher/`
