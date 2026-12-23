# Track: HS Math UI Blockers

Track: `ui-blockers-hs-math_20261224`. Type: bug. Priority: PM.
Source: [ui-ux-review-hs-math-2026-12-23.md](../../reports/ui-ux-review-hs-math-2026-12-23.md), section "Blocks a student".
Plan: [plan.md](./plan.md).

## Overview

The review report of 2026-12-23 marks 11 findings of the four high school math apps as "blocks a student". This track fixes these findings.
The order came from the PM. Each phase is small enough for one builder in one run.

The review base commit is `453408b66`. Line numbers in the report refer to that commit.

## Rules

- Write a failing test for each finding first. Commit it before the fix.
- Do the phases in the order of the plan.
- Do not deploy. A deploy is a separate decision.
- Do not change stored production data. Change the source only.
- Do not add a dependency.
- All other findings stay in the report. Do not fix them in this track.
- Write all page text in ASD-STE100. Use the exact text of the finding where it gives one.

Abbreviations: IM1, IM2 and IM3 are Integrated Math 1, 2 and 3. SRS is the spaced repetition system.

HST-1 covers four apps. Phase 5 fixes IM3. Phase 6 fixes IM1, IM2 and Pre-Calculus. Thus the plan has 12 tasks for 11 findings.

## Findings

### Phase 1: IM3 lesson progress and lesson exit

#### HSL-2: IM3 phase locks do not update after "Mark Complete"

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSL-2. Size: S.
- Route: IM3 `/student/lesson/[lessonSlug]`
- Now: The open phase shows a lock icon. The completed phase has no check mark. The progress bar does not move. The student cannot return to the open phase without a page reload.
- Required behaviour: Derive each phase status from the server status plus `completedPhases` in the client. As an alternative, call `router.refresh()` after a successful complete or skip, and use the new props. The stepper, the sidebar and the arrow keys use the same status.
- Acceptance check: Complete phase 1, open phase 1 again, then open phase 2. The check marks and the progress bar update without a reload.

#### HSL-1: IM3 lesson has no working exit after the last phase

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSL-1. Size: M.
- Route: IM3 `/student/lesson/[lessonSlug]`
- Now: The "Lesson N Complete!" screen has one button, "Continue". The button does nothing. The lesson page has no link to the dashboard.
- Required behaviour: Make the button "Next lesson: <number> <title>" with a link to that lesson. Add a second link "Back to dashboard". Add a permanent "Dashboard" back link in the lesson header (`LessonPageLayout`).
- Acceptance check: Complete the last phase. Both links open the correct page.

### Phase 2: IM3 study review load and saved results

#### HSH-1: SRS Review always shows "All Caught Up!"

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-1. Size: M.
- Route: IM3 `/student/study/review`
- Now: The student always reads "All Caught Up! ... Great job!". No review can start. The page calls a server-only function in the browser. No app code calls `processReview`, the only writer of `due_reviews`.
- Required behaviour: Read the due terms on the server (page or route handler) and pass them to the client. Save each rating with `processReview` through a server route. The route takes the student identity from the session. On a load failure, show "We could not load your reviews" with a Retry button. Do not show praise when the student reviewed nothing.
- Acceptance check: Rate a term "Again" in Flashcards. Make it due. SRS Review lists the term. Block the request: an error shows.

#### HSH-2: Flashcard, matching and speed round results are not saved

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-2. Size: M.
- Route: IM3 `/student/study/flashcards`, `/matching`, `/speed-round`, `/review`
- Now: The student rates cards. Nothing changes and no message shows.
- Required behaviour: Send the results to a server route that takes the student identity from the session. Show "Progress saved" or "Not saved. Retry".
- Acceptance check: Finish one session in each mode. A study session record exists for each mode.

### Phase 3: IM3 flashcards start and matching

#### HSH-34: Flashcards opens with a disabled Start button and "0 cards"

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-34. Size: S.
- Route: IM3 `/student/study/flashcards`
- Now: "All Modules (76 terms)" looks selected, but the button says "Start Flashcard Session (0 cards)" and is disabled.
- Required behaviour: Start `sessionTerms` with `allTerms`, as `MatchingPageClient.tsx` does.
- Acceptance check: Open the page. The button says "(76 cards)" and starts a session.

#### HSH-16: Matching cards cut definitions and the end screen is a dead end

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-16. Size: S.
- Route: IM3 `/student/study/matching`
- Now: Square cards cut each long definition on a phone. The selected card has only a thin border. The button says "All Modules (76 terms)" but a game has 6 pairs. The end screen says "Completion!" with an emoji and no button.
- Required behaviour: Use two columns (terms, definitions) with full text and automatic height. Give the selected card a filled background. Say "6 pairs per game". End with "Pairs: 6. Wrong tries: N", "Play again" and "Back to Study Hub".
- Acceptance check: At 360 px, each definition is complete.

### Phase 4: IM3 practice review page, dark mode cards and teacher link to lessons

#### HST-4: IM3 practice review page (SRS) does not load (HTTP 500)

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-4. Size: M.
- Route: IM3 `/teacher/dashboard/srs`
- Now: The page returns HTTP 500. The cause is an `onChange` handler on the class `<select>` in a server component. No page links to the route. Student cards do not open the student. Objective rows show a pointer cursor but do nothing.
- Required behaviour: Move the select to a client component (`app/teacher/lessons/ClassSelector.tsx` is the model). Link the page from the dashboard as "Practice review". Link each struggling student to the student page. Remove the pointer cursor, or open the students for that objective. Replace "SRS" with "Practice".
- Acceptance check: In a build, the page returns 200 for a teacher with a class. From the dashboard, a teacher opens a struggling student in two clicks.

#### HSH-4: The IM3 curriculum cards are unreadable in dark mode

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HSH-4. Size: S.
- Route: IM3 `/curriculum`
- Now: In dark mode, module titles and lesson names are white on white.
- Required behaviour: Replace `bg-white` with `bg-card`.
- Acceptance check: Set the system to dark. All card text is readable.

#### HST-3: IM3 lesson assignment page has no link to it

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-3. Size: M.
- Route: IM3 `/teacher/lessons`
- Now: The dashboard, the header and the footer have no link to Lessons. The only navigation with "Lessons" is on the Lessons page itself.
- Required behaviour: Put one shared teacher navigation in `app/teacher/layout.tsx` (Dashboard, Students, Gradebook, Scores by standard, Lessons, Practice review, Tests). Highlight the current page.
- Acceptance check: Each IM3 teacher page reaches each other teacher page in one click.
- Note: The report refers to HST-9 for the dead Settings item. The new list of seven links has no Settings item. All other parts of HST-9 stay in the report.

### Phase 5: Password reset in IM3

#### HST-1 (IM3): No teacher or admin can reset a password

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-1. Size: L.
- Route: IM3 teacher and admin pages; IM3 `/auth/forgot-password`
- Now: IM3 tells the student to ask a teacher or administrator. No teacher or admin page has a reset control.
- Required behaviour: Add "Reset password" on the student page. Show a temporary password one time. Use the project auth adapter. Bus Math has a reset route that can be the model (`apps/bus-math-v2/app/api/users/reset-student-password/route.ts`).
- Acceptance check: A teacher resets a test student, and the student signs in.
- Note: The mutation `resetStudentPassword` exists in `apps/integrated-math-3/convex/auth.ts`. No app code calls it.

### Phase 6: Password reset in IM1, IM2 and Pre-Calculus

#### HST-1 (IM1, IM2, Pre-Calculus): No teacher or admin can reset a password

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-1. Size: L.
- Route: IM1, IM2 and Pre-Calculus teacher pages
- Now: IM1, IM2 and Pre-Calculus have no reset control.
- Required behaviour: Add "Reset password" on the student page of each app. Show a temporary password one time. Use the project auth adapter. Use the phase 5 result as the model.
- Acceptance check: In each app, a teacher resets a test student, and the student signs in.
- Note: IM1 has no student page. Its teacher dashboard lists the students of the selected class. Put the IM1 control on that list. `convex/auth.ts` of these three apps has no reset mutation.

### Phase 7: IM3 classes page

#### HST-2: IM3 has no page to create a class, create a student account, or enroll a student

- Report: `measure/reports/ui-ux-review-hs-math-2026-12-23.md`, finding HST-2. Size: L.
- Route: IM3 `/teacher/lessons`, `/teacher/students`, `/teacher/dashboard/srs`
- Now: "Create a class to start assigning lessons." No create control exists. `createStudentAccount` in `convex/auth.ts` has no caller in the UI. Only seed code inserts classes.
- Required behaviour: Add a Classes page with "Create class", "Add students" and "Create account".
- Acceptance check: A new teacher creates a class, adds one student and assigns one lesson in the UI.

## Done when

- Each finding passes its acceptance check.
- Each finding has a test that failed before the fix and passes after it.
- The tests, the lint check and the type check of each changed app show no new failure against the base commit.
