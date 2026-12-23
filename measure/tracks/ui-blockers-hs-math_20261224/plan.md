# Implementation Plan: HS Math UI Blockers

Track: `ui-blockers-hs-math_20261224`. Type: bug.
Specification: [spec.md](./spec.md).
Workflow: `measure/workflow.md`.

Write the failing test first in each task. Record the commit sha on the task line when the task is complete.
A `- New files:` line names files that do not exist at the start. The builder adds each created file to the `- Paths:` line.

## Phase 1: IM3 lesson progress and lesson exit

- [ ] HSL-2: IM3 phase locks do not update after "Mark Complete". Write the failing test, then fix it.
  - Test in `apps/integrated-math-3/__tests__/components/lesson/LessonRenderer.test.tsx`: after a complete, phase 2 is open in the stepper and the sidebar.
- [ ] HSL-1: IM3 lesson has no working exit after the last phase. Write the failing test, then fix it.
  - Tests in `apps/integrated-math-3/__tests__/components/lesson/LessonCompleteScreen.test.tsx` and `apps/integrated-math-3/__tests__/components/textbook/LessonPageLayout.test.tsx`: the links have the correct targets.
- Paths: apps/integrated-math-3/components/lesson/LessonRenderer.tsx, apps/integrated-math-3/components/lesson/LessonCompleteScreen.tsx, apps/integrated-math-3/components/textbook/LessonPageLayout.tsx, apps/integrated-math-3/app/student/lesson/[lessonSlug]/page.tsx, apps/integrated-math-3/convex/student.ts

## Phase 2: IM3 study review load and saved results

- [ ] HSH-1: SRS Review always shows "All Caught Up!". Write the failing test, then fix it.
  - Tests for the review page and the server route: due terms show, a load failure shows Retry, and one rating calls `processReview` one time.
- [ ] HSH-2: Flashcard, matching and speed round results are not saved. Write the failing test, then fix it.
  - Tests for the server route and the four page clients: a finished session sends one record, and a failure shows Retry.
- Paths: apps/integrated-math-3/app/student/study/review/page.tsx, apps/integrated-math-3/app/student/study/review/ReviewPageClient.tsx, apps/integrated-math-3/app/student/study/flashcards/FlashcardsPageClient.tsx, apps/integrated-math-3/app/student/study/matching/MatchingPageClient.tsx, apps/integrated-math-3/app/student/study/speed-round/SpeedRoundPageClient.tsx, apps/integrated-math-3/components/student/ReviewSession.tsx, apps/integrated-math-3/components/student/FlashcardPlayer.tsx, packages/study-hub-core/src/study/base-session.tsx
- New files: one or two route handlers below `apps/integrated-math-3/app/api/study/`

## Phase 3: IM3 flashcards start and matching

- [ ] HSH-34: Flashcards opens with a disabled Start button and "0 cards". Write the failing test, then fix it.
  - Test for `FlashcardsPageClient`: on load the button shows the count of all terms and is enabled.
- [ ] HSH-16: Matching cards cut definitions and the end screen is a dead end. Write the failing test, then fix it.
  - Test in `apps/integrated-math-3/__tests__/components/student/MatchingGame.test.tsx`: no line clamp, two columns, the end text, and both end controls.
- Paths: apps/integrated-math-3/app/student/study/flashcards/FlashcardsPageClient.tsx, apps/integrated-math-3/app/student/study/matching/MatchingPageClient.tsx, apps/integrated-math-3/components/student/MatchingGame.tsx

## Phase 4: IM3 practice review page, dark mode cards and teacher link to lessons

- [ ] HST-4: IM3 practice review page (SRS) does not load (HTTP 500). Write the failing test, then fix it.
  - Tests: the page renders with one class, no server component passes an event handler, and each struggling student has a link. Extend `apps/integrated-math-3/__tests__/app/teacher/srs-dashboard-page-source.test.ts` and `apps/integrated-math-3/__tests__/components/teacher/srs/StrugglingStudentsPanel.test.tsx`.
- [ ] HSH-4: The IM3 curriculum cards are unreadable in dark mode. Write the failing test, then fix it.
  - Test in `apps/integrated-math-3/__tests__/app/curriculum.test.tsx`: each module card uses `bg-card`.
- [ ] HST-3: IM3 lesson assignment page has no link to it. Write the failing test, then fix it.
  - Test in `apps/integrated-math-3/__tests__/components/teacher/TeacherNavigation.test.tsx`: the navigation has the seven links and highlights the current page.
- Paths: apps/integrated-math-3/app/teacher/dashboard/srs/page.tsx, apps/integrated-math-3/components/teacher/srs/SrsDashboardPanel.tsx, apps/integrated-math-3/components/teacher/srs/StrugglingStudentsPanel.tsx, apps/integrated-math-3/components/teacher/srs/WeakObjectivesPanel.tsx, apps/integrated-math-3/app/teacher/dashboard/page.tsx, apps/integrated-math-3/app/curriculum/page.tsx, apps/integrated-math-3/app/teacher/layout.tsx, apps/integrated-math-3/app/teacher/lessons/page.tsx, apps/integrated-math-3/components/teacher/TeacherNavigation.tsx
- New files: one client class selector for the practice review page

## Phase 5: Password reset in IM3

- [ ] HST-1 (IM3): No teacher or admin can reset a password. Write the failing test, then fix it.
  - Tests for the reset route and the student page: a teacher gets one temporary password, a student gets a refusal, and the student signs in with the new password.
- Paths: apps/integrated-math-3/app/teacher/students/page.tsx
- New files: `apps/integrated-math-3/app/api/users/reset-student-password/route.ts`; one client component for the reset control below `apps/integrated-math-3/components/teacher/`

## Phase 6: Password reset in IM1, IM2 and Pre-Calculus

- [ ] HST-1 (IM1, IM2, Pre-Calculus): No teacher or admin can reset a password. Write the failing test, then fix it.
  - Tests in each app for the mutation, the server entry and the control.
- Paths: apps/integrated-math-1/convex/auth.ts, apps/integrated-math-1/convex/teacher.ts, apps/integrated-math-1/app/teacher/dashboard/page.tsx, apps/integrated-math-1/app/teacher/dashboard/actions.ts, apps/integrated-math-2/convex/auth.ts, apps/integrated-math-2/app/teacher/students/[id]/page.tsx, apps/integrated-math-2/app/teacher/actions.ts, apps/pre-calculus/convex/auth.ts, apps/pre-calculus/app/teacher/gradebook/[student]/page.tsx
- New files: one server entry for Pre-Calculus below `apps/pre-calculus/app/`; one client component for the reset control in each app

## Phase 7: IM3 classes page

- [ ] HST-2: IM3 has no page to create a class, create a student account, or enroll a student. Write the failing test, then fix it.
  - Tests for the class mutations, the server entries and the Classes page: create a class, add a student, create an account, and refuse a student caller.
- Paths: apps/integrated-math-3/app/teacher/lessons/page.tsx, apps/integrated-math-3/app/teacher/dashboard/srs/page.tsx, apps/integrated-math-3/components/teacher/TeacherNavigation.tsx
- New files: `apps/integrated-math-3/app/teacher/classes/page.tsx`; `apps/integrated-math-3/convex/teacher/classes.ts`; the server entries and the form components for the page
