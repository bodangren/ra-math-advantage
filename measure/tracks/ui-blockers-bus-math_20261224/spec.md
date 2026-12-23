# Track: Bus Math UI Blockers

Track: `ui-blockers-bus-math_20261224`. Type: bug. Priority: PM.
Source: [ui-ux-review-bus-math-2026-12-23.md](../../reports/ui-ux-review-bus-math-2026-12-23.md), section "Blocks a student".
Plan: [plan.md](./plan.md).

## Overview

The review report of 2026-12-23 marks 17 findings of `apps/bus-math-v2` as "blocks a student". This track fixes these findings.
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

SRS is the spaced repetition system. Each route below is in `apps/bus-math-v2`.

## Findings

### Phase 1: Lesson 1.7 submit, visible links and button text

#### BMP-1: Lesson 1.7 guided practice cannot be submitted

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMP-1. Size: M.
- Route: `/student/lesson/unit-1-lesson-7?phase=3`
- Now: The student sees "Unable to score submission". "Try again" gives the same error. Phase 3 stays incomplete, so phases 4 to 6 stay locked. The activity keeps `autoGrade: true`, but no scorer exists for `spreadsheet`.
- Required behaviour: Set `gradingConfig: { autoGrade: false }` in the object that replaces `activities[0]`, as lesson 1.4 does. Give lesson 1.7 a new lesson version in the source. Add a test: each required activity with `autoGrade: true` has a scorer.
- Acceptance check: Submit the lesson 1.7 guided sheet as a student. The page shows "Work saved". Phase 4 opens.
- Note: The report also says to update the stored activity. This card changes the source only. It does not change stored production data.

#### BMS-36: Header links, footer links and "Sign in" are invisible

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMS-36. Size: S.
- Route: all pages (shared components of `packages/app-shell`)
- Now: Only the link of the current page is visible in the header. The footer links are almost black on black. The "Sign in" button is an empty box.
- Required behaviour: Add `@source "../../../packages/app-shell/src";` to `apps/bus-math-v2/app/globals.css`. Give the "Sign in" link a light text color. Check the other apps that use `UserMenu` before you change it.
- Acceptance check: In a build, all header links, footer links and "Sign in" are readable at 390 px and 1366 px. The text contrast is 4.5:1 or more. Check the teacher pages too.

#### BMS-37: Button text never wraps; Speed Round is 964 px wide on a phone

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMS-37. Size: M.
- Route: `/student/study/speed-round`, lesson quizzes, `/preface`
- Now: The student must scroll sideways to read an answer. Exit ticket answers leave their card. On the preface at 1366 px, the text of the four "Strategic Actions" buttons overlaps.
- Required behaviour: Add `h-auto whitespace-normal` (and `text-left` where the text is long) to these answer and action buttons. On a phone, also remove the inner card border and padding in activity layouts (`px-3` or less at each level).
- Acceptance check: At 390 px, the Speed Round page width is 390 px. The answer options of unit 1 lesson 1 phase 5 are fully visible, with no sideways scroll. On the preface, no button text overlaps.
- Note: The 515 px width of unit 1 lesson 11 phase 2 has a different cause (BMS-39). BMS-39 stays in the report.

### Phase 2: Fair answer checks and wrong answer marks

#### BMP-2: Exact text grading marks correct answers as wrong

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMP-2. Size: M.
- Route: `/student/lesson/unit-1-lesson-11?phase=2`; all short-answer checks in units 2 to 8
- Now: "Noncurrent liabilities", "Liability" or "A,L,E" score zero. "$700" in a numeric check scores zero. The input says only "Type your answer".
- Required behaviour: (1) For fixed sets (A/L/E, current or non-current, valid or invalid, the missing word) add `options` and show choice buttons. (2) For numbers, remove "$" and spaces before the parse, set `inputMode="decimal"`, and use the placeholder "Number, for example 1250". (3) Accept a list of correct text answers where free text stays.
- Acceptance check: "$1,750" scores correct for 1750. Each lesson 1.11 question with a fixed set shows buttons.
- Note: A change of lesson 1.11 content needs a new lesson version in the source. The card does not change stored production data.

#### BMP-3: A student never learns which quiz answer was wrong

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMP-3. Size: M.
- Route: phases 3 and 5 of almost every lesson (`comprehension-quiz`, `tiered-assessment`, `fill-in-the-blank`)
- Now: The only result is a total. No question has a mark, also after a pass. Some checks say "Review the hints", but there are no hints. "Try again" clears every answer. Explanations never show.
- Required behaviour: Return from the assessment POST, after the save, for each question: correct or not, and the explanation. Show a mark and the explanation under each question. Do not return the correct value while attempts remain. "Try again" keeps the correct answers and clears the wrong ones. Replace both messages with "Check the questions marked wrong."
- Acceptance check: Submit one wrong answer. That question has a mark. The other answer stays after "Try again".

### Phase 3: Lesson end and failed phase save

#### BMS-1: The end of a lesson has no next step

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMS-1. Size: M.
- Route: `/student/lesson/[lessonSlug]`, last phase
- Now: On the last phase, the page shows "Phase complete", "Previous Phase" and a grey "Next Phase". No "Lesson Complete" panel and no link to the next lesson show before a reload.
- Required behaviour: Compute completion in `LessonRenderer` from `progressData` (all phases are `completed`). Call `router.refresh()` after the last phase completes, so `recommendedLesson` arrives. On the last phase, replace "Next Phase" with "Next lesson: <title>". If there is no next lesson, show "Back to Dashboard".
- Acceptance check: Complete a lesson in one session without a reload. A link to the next lesson appears on the last phase.

#### BMS-7: A failed phase save repeats without end; a teacher cannot go through a lesson

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMS-7. Size: M.
- Route: `/student/lesson/[lessonSlug]` (also a teacher account that opens the page)
- Now: "Recording progress..." stays on the screen with no error and no retry button. In the teacher view, each stepper marker is locked. The page does not say that it is a preview.
- Required behaviour: Try the automatic save one time per phase. On failure, show "Progress was not saved." with a "Try again" button. For teacher and admin roles, show a "Teacher preview" label, open all phases, and do not call the progress or completion APIs.
- Acceptance check: Block `/api/phases/complete`; the network log shows one request. A teacher can open each phase. The browser console shows no 403.

### Phase 4: Practice tests for units 5 to 8

#### BMS-8: Practice tests for units 5-8 test topics that are not those units

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMS-8. Size: M.
- Route: `/student/study/practice-tests/[5-8]`
- Now: Unit 5 = inventory. Unit 6 = markup and break-even (course: inventory and project costing). Unit 7 = capital budgeting (course: financing). Unit 8 = ratios and valuation (course: integrated model). The lesson names in units 1-4 also differ from the course lesson names. The cards show only "Unit N".
- Required behaviour: Write the unit 5-8 banks again from the course lessons. Use the real lesson titles. Show the unit title on each card. Until then, hide the units that do not match. Take the lesson titles from the published manifest.
- Acceptance check: Each question maps to a lesson title of the same unit on the dashboard. Each lesson name in a practice test is a lesson title of that unit.

### Phase 5: First study cards and curriculum links

#### BMS-2: Flashcards and SRS Review are always empty for a new student

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMS-2. Size: M.
- Route: `/student/study/flashcards`, `/student/study/review`
- Now: Flashcards shows "No Terms Due. You're all caught up!" and Review shows "All caught up!". The page has no title, no back link and no button. The student can never start.
- Required behaviour: When no term is due, add up to 10 unseen glossary terms to the session (filtered by unit). Show "All caught up" only if the student has no unseen term and no due term.
- Acceptance check: Sign in with a student who has no study data. Open Flashcards. A card appears.

#### BMS-3: The curriculum page does not link to any unit or lesson

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMS-3. Size: S.
- Route: `/curriculum`
- Now: Eight cards look like links. A click does nothing. No lesson title is on the page. On a phone, two carousels show one unit each.
- Required behaviour: Use the existing `app/curriculum/CurriculumUnitCard.tsx` (it lists all lessons with links, but no file imports it). Show one vertical list on a phone. Remove the two carousels.
- Acceptance check: From `/curriculum`, a user can open each of the 89 lessons.

### Phase 6: Student page links and dark mode boxes

#### BMT-1: A teacher cannot open the student page

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMT-1. Size: M.
- Route: `/teacher`, `/teacher/gradebook`, `/teacher/units/[n]`
- Now: No link goes to `/teacher/students/[studentId]`. The student rows on the dashboard and the names in the gradebooks are plain text. The button on that page reads "Resume Lesson" and opens the student lesson view.
- Required behaviour: Make each student name a link to `/teacher/students/{id}` on the dashboard, both gradebooks and the analytics student list. Add links on the student page to the competency detail. Replace the "Next Best Lesson" button (it opens the student lesson route) with a link to the teacher lesson page.
- Acceptance check: From the dashboard, one click opens a student. No button on that page opens a `/student/` route.

#### BMP-30: Dark mode: account notes and peer critique questions have light text on light boxes

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMP-30. Size: S.
- Route: `/student/lesson/unit-1-lesson-2?phase=3`, `unit-1-lesson-8?phase=3`
- Now: In dark mode the text color is near white. Sorted notes use `bg-white`, folders use `bg-blue-50`, and critique cards use `bg-slate-50`. The names and questions are unreadable.
- Required behaviour: Use theme colors (`bg-card text-card-foreground`, `bg-muted`), or add `dark:` variants.
- Acceptance check: With a dark device theme, each note and question is readable.

### Phase 7: Keyboard use of the study cards and the Matching Game

#### BMP-5: Flashcards and SRS review do not work with a keyboard

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMP-5. Size: S.
- Route: `/student/study/flashcards`, `/student/study/review`
- Now: The flip control is a `div` card with `onClick` only. A keyboard or screen reader user cannot show the answer.
- Required behaviour: Make the card a `<button>`. Use the text "Show answer".
- Acceptance check: Tab to the card, press Enter, then select a rating with the keyboard.

#### BMP-6: The Matching Game does not work with a keyboard and is tight on a phone

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMP-6. Size: S.
- Route: `/student/study/matching`
- Now: Tab does not reach a tile. On 390 px, three columns make tall, narrow tiles.
- Required behaviour: Use `<button aria-pressed>` tiles. Use `grid-cols-2 sm:grid-cols-3`, or a term column and a definition column.
- Acceptance check: Finish a game with the keyboard. At 390 px each definition shows three words or more on a line.

### Phase 8: Safe teacher actions

#### BMT-4: "Deactivate Student" has no confirmation and no undo

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMT-4. Size: M.
- Route: gradebook tables, menu "Edit Details"
- Now: A red button is next to "Save Changes". One click deactivates the account and removes the row. No screen lists deactivated students.
- Required behaviour: Move the action to its own menu item. Ask "Deactivate {name}? The student cannot sign in." Add a "Deactivated students" list with "Reactivate" (the mutation accepts `deactivate:false`).
- Acceptance check: Cancel keeps the account. A teacher can reactivate a student in the UI.

#### BMT-5: Bulk import passwords can be lost with one key or click

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMT-5. Size: S.
- Route: `/teacher`, "Bulk Import"
- Now: After account creation, the passwords exist only in the dialog. Escape closes the dialog and the credentials sheet. A click outside or "Close" clears the result. The same applies to the single create dialog.
- Required behaviour: Open the credentials sheet at once on success. Ignore Escape and outside clicks while passwords are on screen. On close, ask "Close without printing? You cannot see these passwords again." Delete the text "The next step is to generate a printable credentials sheet".
- Acceptance check: Escape on the success step does not discard passwords.

#### BMT-18: "Bump Priority" forgets the selected topic and fails with the keyboard

- Report: `measure/reports/ui-ux-review-bus-math-2026-12-23.md`, finding BMT-18. Size: M.
- Route: `/teacher/srs`
- Now: The dialog opens with an empty select, so the teacher selects the topic again. With the keyboard, Enter on the button only expands the row. After the action there is no result message.
- Required behaviour: Pass the topic ID into the dialog and select it. Make the expand control a real button beside the action, not around it. Call the action "Make due now". Show "Due now for N students" from `affectedCount`.
- Acceptance check: Enter on the button opens the dialog with the topic selected.

## Done when

- Each finding passes its acceptance check.
- Each finding has a test that failed before the fix and passes after it.
- The tests, the lint check and the type check of each changed app show no new failure against the base commit.
