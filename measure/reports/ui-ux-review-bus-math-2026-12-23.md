# UI and UX review: Math for Business Operations (`apps/bus-math-v2`)

- Date: 2026-12-23
- Review base commit: 453408b66
- Scope: public pages, student pages, practice and activity components, and teacher pages of `apps/bus-math-v2`.
- Method: code review, and screenshots at 390x844 and 1366x768. The screenshots come from development servers with local test data. A production build can differ.
- Screenshot file names in "Evidence" refer to local review files in `~/.local/share/ra-ui-review/2026-12-23/shots/` (folder `bus-math-v2/`). These files are not in this repository. "Evidence: code" means that no viewed screenshot shows the point.
- Paths are relative to `apps/bus-math-v2/`, unless a path starts with `apps/` or `packages/`.
- Order: inside each severity group, the value for the student sets the order. Teacher-only items follow the student items.
- An id is a fixed label, not a rank. "Also reported as" lists the ids that this report merged into a finding.

## Counts after merging

| Severity | Findings |
|---|---|
| Blocks a student | 17 |
| Confuses | 63 |
| Polish | 21 |
| Total | 101 |

## 10 changes to make first

1. BMP-1 (M): Make lesson 1.7 guided practice submit.
2. BMS-36 (S): Make header links, footer links and "Sign in" visible.
3. BMS-37 (M): Let answer and action button text wrap.
4. BMP-2 (M): Accept correct answers in short-answer and number checks.
5. BMP-3 (M): Show the student which quiz answers are wrong.
6. BMS-1 (M): Show a next step at the end of a lesson.
7. BMS-8 (M): Make practice tests 5 to 8 match the course units.
8. BMS-2 (M): Give a new student cards in Flashcards and SRS Review.
9. BMT-1 (M): Link each student name to the student page.
10. BMS-3 (S): Link the curriculum page to its units and lessons.

## Findings

### Blocks a student (17)

#### BMP-1: Lesson 1.7 guided practice cannot be submitted

- Severity: blocks a student
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-7?phase=3`
- File:line: `lib/curriculum/published-manifest.ts:1988`; `lib/assessments/scoring.ts:305`; `app/api/progress/assessment/route.ts` (calculateScore branch)
- Trace: lesson 1.7 phase 3 > `spreadsheet` (required) > Submit Spreadsheet > `/api/progress/assessment` > the activity keeps `autoGrade: true` > no scorer exists for `spreadsheet` > HTTP 422.
- Now: The student sees "Unable to score submission". "Try again" gives the same error. Phase 3 stays incomplete, so phases 4 to 6 stay locked.
- Change: Set `gradingConfig: { autoGrade: false }` in the object that replaces `activities[0]`, as lesson 1.4 does. Publish a new lesson version and update the stored activity. Add a test: each required activity with `autoGrade: true` has a scorer.
- How to check: Submit the lesson 1.7 guided sheet as a student. The page shows "Work saved". Phase 4 opens.
- Size: M
- Evidence: code

#### BMS-36: Header links, footer links and "Sign in" are invisible

- Severity: blocks a student
- App and route: bus-math-v2, all pages (shared components of `packages/app-shell`)
- File:line: apps/bus-math-v2/app/globals.css:3-5; apps/integrated-math-3/app/globals.css:6 (working example); packages/app-shell/src/layout/HeaderSimple.tsx:92; packages/app-shell/src/layout/Footer.tsx:88-92; packages/app-shell/src/components/UserMenu.tsx:44-49
- Also reported as: BMT-30 (teacher pages)
- Trace: the links use `text-white/55`; Tailwind in this app scans only the app directory, so no rule exists; the links get the dark body color on the dark header.
- Now: On a laptop, only the link of the current page is visible in the header. All footer links are almost black on black. The "Sign in" button is an empty box. Study pages have no other way out. The existing `dist` CSS (dated 2026-11-24, older than the reviewed commit) also has no `text-white/55` rule, so a build is likely to show the same fault.
- Change: Add `@source "../../../packages/app-shell/src";` to `apps/bus-math-v2/app/globals.css`. This covers `HeaderSimple.tsx`, `Footer.tsx` and `UserMenu.tsx`. `apps/integrated-math-3/app/globals.css:6` adds this source. Give the "Sign in" link a light text color. It has no text color class. Check the other apps that use `UserMenu` before you change it.
- How to check: In a build, all header links, footer links and "Sign in" are readable at 390 px and 1366 px. The text contrast is 4.5:1 or more. Check the teacher pages too.
- Size: S
- Evidence: screenshot auth-login--signedout--laptop.png, search--signedout--laptop.png, home--signedout--phone.png, unknown-url--signedout--laptop.png, teacher-dashboard--teacher--laptop.png, teacher-gradebook--teacher--laptop.png

#### BMS-37: Button text never wraps; Speed Round is 964 px wide on a phone

- Severity: blocks a student
- App and route: bus-math-v2, `/student/study/speed-round`, lesson quizzes, `/preface`
- File:line: components/ui/button.tsx:8; components/student/SpeedRoundGame.tsx:325-333; components/activities/quiz/ComprehensionCheck.tsx:242-248; components/activities/simulations/CashFlowChallenge.tsx:694-760; components/student/LessonRenderer.tsx (nested padding)
- Also reported as: BMP-8
- Trace: the button base has `whitespace-nowrap`; a phone student opens Speed Round; the answers run out of the buttons to 964 px while the timer runs.
- Now: The student must scroll sideways to read an answer. Exit ticket answers leave their card (page width 575 px). On the preface at 1366 px, the text of the four "Strategic Actions" buttons overlaps.
- Change: Add `h-auto whitespace-normal` (and `text-left` where the text is long) to these answer and action buttons. A change of the base class is also possible, but check the toolbar buttons then. On a phone, also remove the inner card border and padding in activity layouts (`px-3` or less at each level).
- How to check: At 390 px, the Speed Round page width is 390 px. The answer options of unit 1 lesson 1 phase 5 are fully visible, with no sideways scroll. On the preface, no button text overlaps. The 515 px width of unit 1 lesson 11 phase 2 has a different cause (see BMS-39, quiz title rows that do not wrap).
- Size: M
- Evidence: screenshot study-speed-round--default--phone.png, component-comprehension-quiz--after-wrong--phone.png, preface--signedout--laptop.png

#### BMP-2: Exact text grading marks correct answers as wrong

- Severity: blocks a student
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-11?phase=2`; all short-answer checks in units 2 to 8
- File:line: `lib/assessments/scoring.ts:64,155-167`; `components/activities/quiz/TieredAssessment.tsx:347`; `components/activities/quiz/ComprehensionCheck.tsx:264`; `lib/curriculum/generated/unit1-authored.ts` (lesson 11 questions)
- Trace: lesson 1.11 > `tiered-assessment` > free text input > server compares lower-case strings > 2 attempts, 70% to pass, phase required.
- Now: The expected answers include `offsetting`, `missing entry`, `A, L, E`, `Non-Current Liabilities`, `L`. "Noncurrent liabilities", "Liability" or "A,L,E" score zero. A student who types "$700" in a numeric check scores zero, because the server rejects "$". The input says only "Type your answer".
- Change: (1) For fixed sets (A/L/E, current or non-current, valid or invalid, the missing word) add `options` and show choice buttons. (2) For numbers, remove "$" and spaces before the parse, set `inputMode="decimal"`, and use the placeholder "Number, for example 1250". (3) Accept a list of correct text answers where free text stays.
- How to check: "$1,750" scores correct for 1750. Each lesson 1.11 question with a fixed set shows buttons.
- Size: M
- Evidence: code; screenshot component-tiered-assessment--before-unlocked--laptop.png, component-tiered-assessment--after-wrong--phone.png

#### BMP-3: A student never learns which quiz answer was wrong

- Severity: blocks a student
- App and route: bus-math-v2, phases 3 and 5 of almost every lesson (`comprehension-quiz`, `tiered-assessment`, `fill-in-the-blank`)
- File:line: `app/api/activities/[activityId]/route.ts:125-140`; `components/activities/quiz/ComprehensionCheck.tsx:88,283`; `components/activities/quiz/TieredAssessment.tsx:122`; `lib/assessments/scoring.ts` (`buildFeedback`)
- Trace: student fetch removes `correctAnswer` and `explanation` > the component cannot mark questions > the server returns a total only > the phase needs 80% > the next phase stays locked. Many checks have 2 questions, so both must be correct.
- Now: The only result is a total, for example "Score: 0/5 (0%)" and "Keep going! Review the lesson and try again." No question has a mark, also after a pass. Some checks say "Review the hints", but there are no hints. "Try again" clears every answer. Explanations never show, also when `showExplanations` is true.
- Change: Return from the assessment POST, after the save, for each question: correct or not, and the explanation. Show a mark and the explanation under each question. Do not return the correct value while attempts remain. "Try again" keeps the correct answers and clears the wrong ones. Replace both messages with "Check the questions marked wrong."
- How to check: Submit one wrong answer. That question has a mark. The other answer stays after "Try again".
- Size: M
- Evidence: code; screenshot component-comprehension-quiz--after-wrong--laptop.png, component-comprehension-quiz--after-right--laptop.png

#### BMS-1: The end of a lesson has no next step

- Severity: blocks a student
- App and route: bus-math-v2, `/student/lesson/[lessonSlug]`, last phase
- File:line: components/student/LessonRenderer.tsx:177; app/student/lesson/[lessonSlug]/page.tsx:162-270
- Trace: student selects Next Phase, the server computes `isLessonComplete=false`, the client then records the last phase, and no code recomputes the value.
- Now: On the last phase, all six steps have a check. The page shows "Phase complete", "Previous Phase" and a grey "Next Phase". No "Lesson Complete" panel and no link to the next lesson show. The code shows the panel only after a reload.
- Change: Compute completion in `LessonRenderer` from `progressData` (all phases are `completed`). Call `router.refresh()` after the last phase completes, so `recommendedLesson` arrives. On the last phase, replace "Next Phase" with "Next lesson: <title>". If there is no next lesson, show "Back to Dashboard".
- How to check: Complete a lesson in one session without a reload. A link to the next lesson appears on the last phase.
- Size: M
- Evidence: code; screenshot lesson-u1-l1-phase6--student--laptop.png

#### BMS-8: Practice tests for units 5-8 test topics that are not those units

- Severity: blocks a student
- App and route: bus-math-v2, `/student/study/practice-tests/[5-8]`
- File:line: lib/practice-tests/question-banks.ts:333-584 (unit starts near lines 334, 405, 474, 540)
- Also reported as: BMP-7
- Trace: a student selects "Unit 5" and gets inventory questions, but course Unit 5 is "Assets That Age" (depreciation).
- Now: Unit 5 = inventory. Unit 6 = markup and break-even (course: inventory and project costing). Unit 7 = capital budgeting (course: financing). Unit 8 = ratios and valuation (course: integrated model). The lesson names in units 1-4 also differ from the course lesson names. Each unit has only 3 questions. The cards show only "Unit N".
- Change: Write the unit 5-8 banks again from the course lessons. Use the real lesson titles. Show the unit title on each card. Until then, hide the units that do not match. Take the lesson titles from the published manifest.
- How to check: Each question maps to a lesson title of the same unit on the dashboard. Each lesson name in a practice test is a lesson title of that unit.
- Size: M
- Evidence: code; screenshot study-practice-test--results--phone.png

#### BMS-2: Flashcards and SRS Review are always empty for a new student

- Severity: blocks a student
- App and route: bus-math-v2, `/student/study/flashcards`, `/student/study/review`
- File:line: components/student/BaseReviewSession.tsx:143; convex/study.ts:89-104, 195
- Trace: `getDueTerms` reads only `due_reviews`; only `processReview` inserts a row; the app calls `processReview` only when a due term is on screen.
- Now: Flashcards shows "No Terms Due. You're all caught up!" and Review shows "All caught up!", both with a large X icon. The page has no title, no back link and no button. A student who completed lesson phases still sees it. The student can never start.
- Change: When no term is due, add up to 10 unseen glossary terms to the session (filtered by unit). Show "All caught up" only if the student has no unseen term and no due term.
- How to check: Sign in with a student who has no study data. Open Flashcards. A card appears.
- Size: M
- Evidence: code; screenshot study-flashcards--default--laptop.png, study-flashcards--after-lessons--phone.png, new-student-study-review--empty--phone.png

#### BMS-3: The curriculum page does not link to any unit or lesson

- Severity: blocks a student
- App and route: bus-math-v2, `/curriculum`
- File:line: app/curriculum/page.tsx:194-231, 239-280
- Trace: each unit card is a `div` with a hover effect and "11 lessons >", with no `Link` or click handler.
- Now: Eight cards look like links. A click does nothing. No lesson title is on the page. The card text is the description of lesson 1, cut after two lines ("Use the workbook to verify your..."). On a phone, two carousels show one unit each.
- Change: Use the existing `app/curriculum/CurriculumUnitCard.tsx` (it lists all lessons with links, but no file imports it). Show one vertical list on a phone. Remove the two carousels.
- How to check: From `/curriculum`, a user can open each of the 89 lessons.
- Size: S
- Evidence: code; screenshot curriculum--default--laptop.png, curriculum--default--phone.png

#### BMS-7: A failed phase save repeats without end; a teacher cannot go through a lesson

- Severity: blocks a student
- App and route: bus-math-v2, `/student/lesson/[lessonSlug]` (also a teacher account that opens the page, for example from "Resume Lesson")
- File:line: components/student/LessonRenderer.tsx:106-137, 156-170, 183, 290-294, 349; app/student/lesson/[lessonSlug]/page.tsx:158, 173; components/lesson/LessonStepper.tsx:141; hooks/usePhaseProgress.ts:78; hooks/usePhaseCompletion.ts:177
- Also reported as: BMT-33
- Trace: The save fails, `isCompleting` returns to false, and the phase is not completed. Thus the effect calls the save again. The page opens for a teacher, but the progress and completion APIs accept only students and answer 403.
- Now: "Recording progress..." stays on the screen with no error and no retry button. In the teacher view, the screenshots show every stepper marker locked. "Next Phase" is enabled on the reading phase (lesson-u6-l4-phase1) and disabled on the activity phase (phase3). The page does not say that it is a preview. A teacher can read another phase when they change `?phase=N` in the address. The index records repeated 403 errors (development server).
- Change: Try the automatic save one time per phase. On failure, show "Progress was not saved." with a "Try again" button. For teacher and admin roles, show a "Teacher preview" label, open all phases, and do not call the progress or completion APIs.
- How to check: Block `/api/phases/complete`; the network log shows one request. A teacher can open each phase. The browser console shows no 403.
- Size: M
- Evidence: code; screenshot lesson-u6-l4-phase1--teacher-view--laptop.png, lesson-u6-l4-phase3--teacher-view--laptop.png

#### BMP-30: Dark mode: account notes and peer critique questions have light text on light boxes

- Severity: blocks a student
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-2?phase=3`, `unit-1-lesson-8?phase=3`
- File:line: `components/activities/simulations/NotebookOrganizer.tsx:444,525,533,545,680-682`; `components/activities/quiz/PeerCritiqueForm.tsx:57-63,102,260`; `app/layout.tsx:44-49`
- Trace: dark device > `next-themes` adds `.dark` > `--foreground` is light > these boxes stay light > both activities are required.
- Now: The theme follows the device (`defaultTheme="system"`). In dark mode the text color is near white. Sorted notes use `bg-white`, folders use `bg-blue-50`, and critique cards use `bg-slate-50`, with no dark variant and no text color. The names and questions are unreadable. No dark-mode picture exists; verify on a dark device.
- Change: Use theme colors (`bg-card text-card-foreground`, `bg-muted`), or add `dark:` variants.
- How to check: With a dark device theme, each note and question is readable.
- Size: S
- Evidence: code

#### BMP-5: Flashcards and SRS review do not work with a keyboard

- Severity: blocks a student
- App and route: bus-math-v2, `/student/study/flashcards`, `/student/study/review`
- File:line: `components/student/BaseReviewSession.tsx:171`; `components/student/BaseReviewSession.tsx:169-182`
- Also reported as: BMS-24 (flashcard keyboard part)
- Trace: both routes > `BaseReviewSession` > the flip control is a `div` card with `onClick` only > the rating buttons show only after the flip.
- Now: A keyboard or screen reader user cannot show the answer. The text says "Click to reveal the answer".
- Change: Make the card a `<button>`. Use the text "Show answer".
- How to check: Tab to the card, press Enter, then select a rating with the keyboard.
- Size: S
- Evidence: code

#### BMP-6: The Matching Game does not work with a keyboard and is tight on a phone

- Severity: blocks a student
- App and route: bus-math-v2, `/student/study/matching`
- File:line: `components/student/MatchingGame.tsx:215,227`; `components/student/MatchingGame.tsx:215-235`
- Also reported as: BMS-24 (Matching keyboard and phone parts)
- Trace: route > `MatchingGame` > each tile is a `div` card with `onClick`.
- Now: Tab does not reach a tile. On 390 px, three columns make tall, narrow tiles. A definition shows one or two words on each line. No word is cut.
- Change: Use `<button aria-pressed>` tiles. Use `grid-cols-2 sm:grid-cols-3`, or a term column and a definition column.
- How to check: Finish a game with the keyboard. At 390 px each definition shows three words or more on a line.
- Size: S
- Evidence: code; screenshot study-matching--after-pick--phone.png

#### BMT-1: A teacher cannot open the student page

- Severity: blocks a student
- App and route: bus-math-v2, /teacher, /teacher/gradebook, /teacher/units/[n]
- File:line: components/teacher/TeacherDashboardContent.tsx:275-326; components/teacher/GradebookGrid.tsx:230-256; app/teacher/students/[studentId]/page.tsx:94
- Trace: A search for `teacher/students` finds only the `/competency` sub-route links, so no click reaches the student page.
- Now: The page `/teacher/students/[studentId]` has status, guidance and unit progress. No link goes to it. The student rows on the dashboard and the names in the gradebooks are plain text. The page works when you type its URL. Its button reads "Resume Lesson" and it opens the student lesson view, which fails for a teacher (see BMS-7).
- Change: Make each student name a link to `/teacher/students/{id}` on the dashboard, both gradebooks and the analytics student list. Add links on the student page to the competency detail. Replace the "Next Best Lesson" button (it opens the student lesson route) with a link to the teacher lesson page.
- How to check: From the dashboard, one click opens a student. No button on that page opens a `/student/` route.
- Size: M
- Evidence: screenshot teacher-student-detail--teacher--laptop.png, teacher-dashboard--teacher--laptop.png, code

#### BMT-4: "Deactivate Student" has no confirmation and no undo

- Severity: blocks a student
- App and route: bus-math-v2, gradebook tables, menu "Edit Details"
- File:line: components/teacher/TeacherStudentActions.tsx:262-273
- Trace: click → `performUpdateStudent({deactivate:true})` → `applyStudentRowUpdate` removes the row → no control can send `deactivate:false`.
- Now: A red button is next to "Save Changes". One click deactivates the account and removes the row. No screen lists deactivated students.
- Change: Move the action to its own menu item. Ask "Deactivate {name}? The student cannot sign in." Add a "Deactivated students" list with "Reactivate" (the mutation accepts `deactivate:false`).
- How to check: Cancel keeps the account. A teacher can reactivate a student in the UI.
- Size: M
- Evidence: code

#### BMT-5: Bulk import passwords can be lost with one key or click

- Severity: blocks a student
- App and route: bus-math-v2, /teacher, "Bulk Import"
- File:line: components/teacher/TeacherBulkImportDialog.tsx:63-67,96-110,360,383
- Trace: Escape → `setIsOpen(false)`; next open → `resetForm()` → `result=null` → the teacher must reset each password one at a time.
- Now: After account creation, the passwords exist only in the dialog. Escape closes the dialog and the credentials sheet. A click outside or "Close" clears the result. "Close" is beside "View Credentials Sheet". The same applies to the single create dialog.
- Change: Open the credentials sheet at once on success. Ignore Escape and outside clicks while passwords are on screen. On close, ask "Close without printing? You cannot see these passwords again." Delete the text "The next step is to generate a printable credentials sheet".
- How to check: Escape on the success step does not discard passwords.
- Size: S
- Evidence: code

#### BMT-18: "Bump Priority" forgets the selected topic and fails with the keyboard

- Severity: blocks a student
- App and route: bus-math-v2, /teacher/srs
- File:line: components/teacher/srs/TeacherSRSDashboardClient.tsx:155,227; components/teacher/srs/WeakFamiliesPanel.tsx:163-204; components/teacher/srs/BumpPriorityModal.tsx
- Trace: Enter on the inner button → keydown reaches the `role="button"` row → `preventDefault()` cancels the button click → the dialog never opens.
- Now: The dialog opens with an empty select, so the teacher selects the topic again. With the keyboard, Enter on the button only expands the row. After the action there is no result message. The dialog says all students are affected, but only students with a card change.
- Change: Pass the topic ID into the dialog and select it. Make the expand control a real button beside the action, not around it. Call the action "Make due now". Show "Due now for N students" from `affectedCount`.
- How to check: Enter on the button opens the dialog with the topic selected.
- Size: M
- Evidence: code

### Confuses (63)

#### BMS-16: A saved activity that does not complete the phase shows a red error

- Severity: confuses
- App and route: bus-math-v2, lesson pages with a required activity
- File:line: components/lesson/ActivityRenderer.tsx:249-275, 427; app/api/phases/complete/route.ts:232-236; convex/api.ts:170-192
- Also reported as: BMP-4
- Now: The student submits a quiz below the pass score. The page shows "Work saved", "Score: 0/5", and then a red box: "Error: Save and pass each required activity before you complete this phase." The server code gives the same error after the first activity of a phase with two or more required activities (unit 1 lessons 8-11, lesson 11 of units 2-8). An earlier version of this finding said that one activity completes the phase. That was wrong. The "Try again" link sends the same answers again. After a retry, the old score and the old error stay on the screen.
- Change: Handle the 409 `required_activity_incomplete` answer as a normal state, not as an error. Below the pass score: "4 of 5 needed. Try again." With other activities open: "Saved. Complete the other required activity." Remove the "Try again" link of the error. Clear the old result when the student starts a new attempt.
- How to check: Submit a wrong quiz. No red error box appears. Submit one of two activities. The page names the second activity as the next step. In unit 1 lesson 11 phase 2 (4 activities), pass 1 activity. No red error box appears.
- Size: M
- Evidence: code; screenshot component-comprehension-quiz--after-wrong--phone.png, component-comprehension-quiz--after-wrong--laptop.png, component-reflection-journal--after-submit--laptop.png, component-notebook-organizer--after-wrong--laptop.png, component-tiered-assessment--after-wrong--phone.png

#### BMP-26: Wrong accounting equation answers complete the phase and unlock the next one

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-1?phase=3` and `4`
- File:line: `lib/curriculum/published-manifest.ts:1978` (`autoGrade: false`); `convex/api.ts:181-191`; `components/lesson/ActivityRenderer.tsx:386-412`
- Now: A score of 3/20 (15%) or 4/16 (25%) shows "Work saved", "Activity completed!" and "Next phase unlocked!". No field has a right or wrong mark. The submit button is disabled, so the student cannot correct the answers on this screen.
- Change: Keep the unlock if the teacher reviews this work. Show a mark for each part (the server already returns a score). Replace the two green lines with "Saved. 3 of 20 parts are correct." Add "Try again". If a pass mark is intended, set `autoGrade: true` with a `passingScore`.
- How to check: Submit wrong answers: each wrong part has a mark, and the page does not praise or hide the low score.
- Size: M
- Evidence: code; screenshot component-accounting-equation-event--after-wrong--laptop.png, component-accounting-equation-event-independent--after-wrong--laptop.png

#### BMS-4: The phone header has no navigation

- Severity: confuses
- App and route: bus-math-v2, all pages below 768 px (the component is shared with other apps) Note: the same shared header component also affects the four high school math apps.
- File:line: packages/app-shell/src/layout/HeaderSimple.tsx:79; components/header-simple.tsx:6-13
- Now: The phone header shows only the brand and the account control. Preface, Curriculum, Capstone, Glossary and Search are not there. The footer links are not visible (BMS-36).
- Change: Add a menu button below `md` that opens the same `navItems`. When a student is signed in, add "Dashboard" and "Study" to `navItems` for all screen sizes.
- How to check: At 375 px, a user can reach each header destination from a lesson page in two taps.
- Size: M
- Evidence: code; screenshot lesson-u1-l1-phase1--student--phone.png, home--signedout--phone.png

#### BMS-5: Each lesson phase shows a long preamble before the work

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/[lessonSlug]`, all phases
- File:line: components/student/LessonRenderer.tsx:222-283; components/student/PhaseGuidanceCard.tsx:21-72
- Now: Each phase repeats the lesson title, description and "Learning Objectives" box. Then come the stepper, the phase title, and a "Phase Focus" card with the same objectives again. At 390 x 844, the lesson text of phase 1 starts below the first screen. At 1366 x 768, the text of phase 6 starts below the first screen.
- Change: Remove `PhaseGuidanceCard` from the lesson page. Show the description and objectives on phase 1 only. On phases 2 and later, show one line: "Unit N · Lesson M · <title>".
- How to check: On phase 3 at 375 x 667, the start of the task is visible without a long scroll. The objectives appear one time on phase 1.
- Size: M
- Evidence: code; screenshot lesson-u1-l1-phase1--student--phone.png, lesson-u1-l1-phase6--student--laptop.png

#### BMP-27: Empty or nonsense work shows "Activity completed!"

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-3?phase=3` and `4`; all reviewed workbooks
- File:line: `components/activities/spreadsheet/ReviewedWorkbook.tsx:136-150`; `convex/api.ts:181-191`; `components/lesson/ActivityRenderer.tsx:401-412`
- Now: A workbook with no student entry is accepted ("Waiting for teacher review · Attempt 1") and the next phase opens. Four unrelated words in fill-in-the-blank give "Your work is saved for teacher review." and "Activity completed!". The workbook check only tests the category choice cells.
- Change: Before the submit, require a value in each cell that the rubric uses, and name the empty cells. Do not send the cell list of the rubric values to the student beyond the addresses. For teacher-reviewed work, show "Sent to your teacher. Not graded yet." instead of "Activity completed!".
- How to check: An empty workbook does not submit. A submitted one says that it has no grade yet.
- Size: M
- Evidence: code; screenshot component-spreadsheet-evaluator--after-empty-submit--laptop.png, component-fill-in-the-blank--after-wrong--laptop.png

#### BMP-28: Sorted account notes overlap, so names and amounts are unreadable

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-2?phase=3` and `4`; also the unit-1-lesson-1 organizer
- File:line: `components/activities/simulations/NotebookOrganizer.tsx:444-455,679`
- Now: On a 1366 px laptop, the amount is printed on top of the account name ("Accounts Payable", "Accrued Wages", "Retained Earnings"). The three folders are about 55 to 90 px wide, because `xl:grid-cols-3` follows the window width, not the lesson column. The name has `min-w-0 flex-1` and shrinks to zero.
- Change: Stack the folders (`grid-cols-1`), or use `grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]`. In each note, put the name on one line and the amount below it.
- How to check: Place all notes at 1366 px and 390 px: each name and amount is separate.
- Size: S
- Evidence: code; screenshot component-notebook-organizer--after-second-try--laptop.png, component-notebook-organizer--placed-wrong--laptop.png (the phone picture has no overlap)

#### BMP-32: After a submit, the student cannot see which options were selected

- Severity: confuses
- App and route: bus-math-v2, each lesson quiz and tiered assessment
- File:line: `components/activities/quiz/ComprehensionCheck.tsx:242-246`; `components/activities/quiz/TieredAssessment.tsx` (option buttons)
- Now: The selected option differs only by a very pale fill (`secondary` against `outline`). All options are disabled at half opacity, so the text is faint. The selected state has no `aria-pressed`.
- Change: Give the selected option a 2 px primary border and a check or dot icon. Keep it at full opacity after the submit. Add `aria-pressed`.
- How to check: After a submit, a viewer can name each selected option at once.
- Size: S
- Evidence: code; screenshot component-comprehension-quiz--after-wrong--laptop.png

#### BMS-12: Lessons have no unit link, lesson number or previous and next lesson

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/[lessonSlug]`
- File:line: components/student/LessonRenderer.tsx:213-227
- Now: The breadcrumb is "Dashboard > <title>". The header shows "Unit 1" only. A student cannot go to the unit list or to the previous lesson. "Review Lesson" opens the last phase, not the start.
- Change: Breadcrumb "Dashboard > Unit N (link to `/student/dashboard#unit-N`) > Lesson M of 11". Add previous and next lesson links below the phase buttons. For a completed lesson, open phase 1.
- How to check: From any lesson, one click opens its unit on the dashboard.
- Size: M
- Evidence: code; screenshot lesson-u1-l1-phase6--student--laptop.png

#### BMS-9: The dashboard is very long and repeats the same facts

- Severity: confuses
- App and route: bus-math-v2, `/student/dashboard`
- File:line: app/student/dashboard/page.tsx:55-275
- Now: The page is 30,831 px high on a 390 px phone (about 36 screens) and 13,767 px on a laptop. A "Student Progress Hub" card with filler text comes before "Continue Learning". Three metric cards follow ("0%", "0/89", "0/9 units"). All 9 units are open with all 89 lesson cards. A new student sees the same page.
- Change: Order: "Continue" card first (title, unit and lesson number, button). Then one line "12 of 89 lessons complete" with one bar. Remove the three metric cards. Show units as closed rows, and open only the current unit. Show each lesson as one row: number, title, status. Keep links "Study" and "Skills". Delete "Guided Progress", "Student Progress Hub" and "Keep moving through each unit...".
- How to check: At 375 px the Continue button is visible without scroll, and all unit rows fit in about three screens.
- Size: M
- Evidence: code; screenshot student-dashboard--with-progress--phone.png, new-student-dashboard--empty--phone.png, student-home--default--laptop.png

#### BMP-13: Written explanations go into one-line spreadsheet cells

- Severity: confuses
- App and route: bus-math-v2, workbook phases of most lessons and the sprint lessons
- File:line: `components/activities/spreadsheet/WorkbookGrid.tsx:262-300`; `lib/curriculum/published-manifest.ts:1888-1908`
- Now: Tasks such as "Explain why..." are typed into a single-line `input`. The grid scrolls inside a box of about 12 rows. On a 390 px phone only column A is visible, and the columns that the student must complete are off the screen.
- Change: Render each text-answer row below the grid as a label and a `textarea` bound to the same cell. Make the first column sticky. Show long instructions as a numbered list.
- How to check: A 40-word answer is fully visible at 390 px. The row label stays visible during sideways scroll.
- Size: M
- Evidence: code; screenshot component-spreadsheet--before--phone.png, component-spreadsheet-evaluator--before--phone.png, component-tiered-assessment--before-unlocked--laptop.png

#### BMP-17: Saved answers disappear from view after a reload

- Severity: confuses
- App and route: bus-math-v2, quiz, reflection, peer critique, notebook, fill-in-the-blank, accounting equation phases
- File:line: `components/lesson/ActivityRenderer.tsx:96-104`; `components/activities/quiz/ReflectionJournal.tsx:78`
- Now: A reload of a phase shows an empty form. A completed activity normally shows "Activity completed!" above or below the empty fields. In one picture the accounting equation form is empty after a saved attempt, with no result and no score. Only workbooks restore work.
- Change: Send the last submission with the activity response. Fill the fields from it and show "Submitted on <date>. Attempt n."
- How to check: Submit, reload: the answers are visible.
- Size: M
- Evidence: code; screenshot component-accounting-equation-event--reloaded-after-wrong--laptop.png

#### BMP-18: Summative checks give two attempts but no retry control

- Severity: confuses
- App and route: bus-math-v2, summative lessons (lesson 11 of each unit)
- File:line: `lib/curriculum/published-manifest.ts:1930-1947`; `components/activities/quiz/ComprehensionCheck.tsx:283`; `components/activities/quiz/TieredAssessment.tsx:405`
- Now: Units 2 to 8 set `allowRetry: false` with `maxAttempts: 2`. After the first attempt the answers are locked and no button shows. A reload opens a new attempt. In lesson 1.11 the attempts left are not shown; after two fails the phase stays locked.
- Change: Show "Attempt 1 of 2". Show "Try again" while an attempt remains. After the last attempt show "No attempts left. Ask your teacher."
- How to check: A summative check shows the second attempt without a reload.
- Size: M
- Evidence: code

#### BMP-12: The guided balance sheets accept an empty sheet and give no feedback

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-4?phase=3` (and 1.7 after BMP-1)
- File:line: `components/activities/spreadsheet/SpreadsheetActivityAdapter.tsx:45,88-93`; `components/activities/spreadsheet/SpreadsheetActivity.tsx:153`
- Now: "Submit Spreadsheet" with no entry completes the phase. There is no draft save, so a reload loses the work. After one submit, later clicks do nothing, without a message. The button style differs from all other activities.
- Change: Use the workbook component behaviour: draft save, a message for empty required cells, "Submitted" state and a "Revise" button.
- How to check: An empty sheet does not submit. A reload keeps the entries. A second submit saves or shows why not.
- Size: M
- Evidence: code; screenshot component-spreadsheet--after-wrong--laptop.png (wrong codes, then "Activity completed!")

#### BMP-9: The accounting equation activity has no room for its choice grid on a phone

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-1?phase=3` and `4`
- File:line: `components/activities/shared/SelectionMatrix.tsx:327,416`
- Now: Three choices stay side by side with upper-case labels and wide letter spacing. At 390 px the labels "ASSET", "LIABILITY", "EQUITY", "INCREASE" and "NO EFFECT" touch or overlap. The "Ending Liabilities" and "Ending Equity" boxes leave their card.
- Change: Below `sm`, stack the choices in one column, or remove the letter spacing and upper case. Reduce the nested padding (see BMS-37).
- How to check: At 390 px no label overlaps or is cut.
- Size: S
- Evidence: code; screenshot component-accounting-equation-event--filled-wrong--phone.png

#### BMS-17: The disabled "Next Phase" button gives no visible reason

- Severity: confuses
- App and route: bus-math-v2, lesson pages
- File:line: components/student/LessonRenderer.tsx:336-355
- Now: The button is grey. The reason is only in a `title` tooltip, which a phone does not show and a disabled button often hides.
- Change: Show text below the button: "Submit the activity above to continue."
- How to check: The text is visible on an open activity phase at 375 px.
- Size: S
- Evidence: code; screenshot lesson-u6-l4-phase3--teacher-view--laptop.png, lesson-u1-l1-phase6--student--laptop.png

#### BMP-20: The accounting equation submit button stays disabled without a reason

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-1?phase=3` and `4`
- File:line: `components/activities/accounting/AccountingEquationEventActivity.tsx:66-83,341`
- Now: All fields and an explanation are necessary. A total typed as "7,000" is not accepted and gives no message. The button stays grey. After the save there is no retry control.
- Change: Accept commas. Under the button, name what is missing ("Ending Assets, Explanation"). Add "Try again" after a saved independent or guided result.
- How to check: "7,000" is accepted. An empty field is named.
- Size: S
- Evidence: code; screenshot component-accounting-equation-event--reloaded-after-wrong--laptop.png (disabled button, no message)

#### BMP-11: The Notebook Organizer submits on the last drop

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-2?phase=3` and `4`
- File:line: `components/activities/simulations/NotebookOrganizer.tsx:211-245,500,691`
- Now: The student response has no category keys, so the component submits when the last item gets a folder. The student cannot check or move an item first. The result shows "Score: 4/11 (36%)" but does not mark the wrong items. A live "Balanced / Not balanced" badge acts as an answer hint. The footer says "Submitted as canonical practice evidence."
- Change: Remove the automatic submit. Submit only with the button. After the submit, mark each wrong item. Replace the footer text with "Submitted". Show the balance badge only in guided practice.
- How to check: Place all items: nothing is saved until the student selects Submit.
- Size: S (wrong-item marks need the per-question results of BMP-3)
- Evidence: code; screenshot component-notebook-organizer--before-unlocked--laptop.png, component-notebook-organizer--placed-wrong--laptop.png

#### BMS-39: Quiz headers push the badges off a phone screen

- Severity: confuses
- App and route: bus-math-v2, lesson quizzes (unit 1 lesson 11 phase 2 and others)
- File:line: components/activities/quiz/TieredAssessment.tsx:279; components/activities/quiz/ComprehensionCheck.tsx:195
- Now: The title and the two badges stay on one row. "ASSESSMENT" and "KNOWLEDGE" go past the card, and the Mastery Check page is 515 px wide on a 390 px phone. A card title, a mode badge and a tier badge also repeat the activity title above them.
- Change: Add `flex-wrap` to both title rows. Remove the mode badge.
- How to check: At 390 px, the page width of unit 1 lesson 11 phase 2 is 390 px.
- Size: S
- Evidence: screenshot component-tiered-assessment--before--phone.png

#### BMS-15: Callouts show raw Markdown symbols

- Severity: confuses
- App and route: bus-math-v2, unit 1 lessons (8 callouts)
- File:line: components/lesson/Callout.tsx:70
- Now: The "Why This Matters" box shows "**A = L + E**" with the asterisks.
- Change: Render the callout content with `MarkdownRenderer`. Remove `role="alert"` (use `role="note"`).
- How to check: Unit 1 lesson 1 phase 1 shows bold text and no asterisks.
- Size: S
- Evidence: code; screenshot lesson-u1-l1-phase1--student--phone.png

#### BMS-6: The phase guidance text is wrong for many lessons

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/[lessonSlug]`
- File:line: lib/curriculum/phase-guidance.ts:23-190; lib/curriculum/types.ts:89-103; components/student/LessonRenderer.tsx:65-75
- Now: The guidance depends only on the lesson order number. Examples:
  - Lessons 1-4 of every unit say "Explain the example with assets, liabilities, and equity" (also in payroll and financing units).
  - The capstone (order 1) shows the same accounting text.
  - Lesson 11 phase 3 is "Review", but the card says "Understanding".
  - Project phases 2-4 say "Work through workshop in a way that advances the lesson objective."
  - Students see teacher wording: "teacher-led interactive support", "without teacher intervention", "live teacher facilitation".
- Change: Remove the "Phase Focus" card (see BMS-5) and delete `phase-guidance.ts` if no other caller needs it. If the owner keeps the card, show it only when the lesson has authored guidance. Do not use a fallback.
- How to check: No phase of unit 7 lesson 2 or of the capstone mentions "assets, liabilities, and equity" in a guidance card.
- Size: S
- Evidence: code; screenshot lesson-u6-l4-phase3--teacher-view--laptop.png

#### BMS-13: The same filler instructions repeat in dozens of lessons

- Severity: confuses
- App and route: bus-math-v2, lesson phases
- File:line: lib/curriculum/published-manifest.ts (phase text builders); lib/curriculum/generated/
- Now: These texts appear without change in 49 lessons each: "Identify the known values. Select the rule in the example. Calculate your answer and check the units.", "Complete the assigned case...", "Use the new figures below...", "Choose one assumption. If it changes, which amount changes first?...". Hook phases end with "Identify the quantities, units and reporting period." Project lessons use one of 3 descriptions such as "Prepare the first model." Many descriptions end with "Use the workbook to verify your result."
- Change: Replace each generic block with one sentence that names the task of that lesson, or delete it when the activity already states the task. Delete "Use the workbook to verify your result." from descriptions. A content change needs the normal seed and version path.
- How to check: No instruction block of more than one sentence is identical in more than 5 lessons.
- Size: L
- Evidence: code; screenshot lesson-u6-l4-phase3--teacher-view--laptop.png

#### BMS-11: A signed-out user loses the lesson after sign-in

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/[lessonSlug]`
- File:line: app/student/lesson/[lessonSlug]/page.tsx:99
- Now: A lesson link from search, the capstone page or a teacher goes to sign-in, and then to the dashboard. The other student pages keep the target.
- Change: Use `requireStudentSessionClaims`-style redirect with `?redirect=/student/lesson/<slug>` (keep `?phase=`). Keep teacher access. Use a same-site path only.
- How to check: Open a lesson link while signed out, sign in, and the same lesson opens.
- Size: S
- Evidence: code

#### BMS-10: "Continue Learning" can send the student back to an old lesson

- Severity: confuses
- App and route: bus-math-v2, `/student/dashboard` and the lesson-complete panel
- File:line: lib/student/dashboard.ts:151-182
- Now: The next lesson is the first lesson in course order with status "in progress". If a student left one phase open in unit 1 and now works in unit 3, "Continue" opens unit 1.
- Change: Return the last progress time with each lesson. Select the lesson in progress with the newest time. If none is in progress, select the first lesson after the last completed lesson.
- How to check: Test with an old partial lesson and a newer partial lesson. "Continue" opens the newer lesson.
- Size: M
- Evidence: code

#### BMS-14: Lessons ask for written answers but give no place to write

- Severity: confuses
- App and route: bus-math-v2, reflection phases
- File:line: lib/curriculum/published-manifest.ts; components/student/LessonRenderer.tsx:121-137
- Now: "Choose one assumption... Explain how you verified the result." and "What did you check yourself?" show as text only. The phase completes when the student opens it.
- Change: Add one text field with "Save" to these phases. If the class discusses the question aloud, write "Discuss with a partner." instead.
- How to check: Each prompt with "Explain" or "Record" has a field or says where to answer.
- Size: M
- Evidence: code; screenshot lesson-u1-l1-phase6--student--laptop.png

#### BMP-14: Workbooks give a score with no criteria and no comment

- Severity: confuses
- App and route: bus-math-v2, all reviewed workbooks
- File:line: `app/api/activities/[activityId]/route.ts:136` (removes `rubric`); `convex/workbookReview.ts:75`; `components/activities/spreadsheet/ReviewedWorkbook.tsx:280`
- Now: Before the submit, the student does not see how the teacher gives points. After the review, the student sees only "Teacher grade · 3 / 6" (the capstone defense also shows text).
- Change: Show rubric descriptions and points (not the target cells or values) above "Submit for review". Show a teacher comment with the grade if the review can hold one; this needs a new field.
- How to check: A student sees the criteria before the submit.
- Size: M
- Evidence: code; screenshot component-spreadsheet-evaluator--after-empty-submit--laptop.png

#### BMS-23: A practice test needs four screens of filler before question 1

- Severity: confuses
- App and route: bus-math-v2, `/student/study/practice-tests/[unit]`
- File:line: components/student/PracticeTestEngine.tsx:146-150, 244-345, 371, 410-420
- Also reported as: BMP-23
- Now: "Welcome..." > Next > lesson selection > Next > a one-line tip > Next > "You're ready!" > Start Test. The first screen holds two sentences and "Next". The result screen shows a lesson with "0/0", has only "Retry Test", and no link to a lesson. The "Guided practice" and "Independent practice" screens hold one sentence and no practice. After a wrong answer, the page marks only the correct option. The student cannot see the selected option. The result says "Great job!" at 67%.
- Change: One setup screen with the lesson checkboxes, the number of questions and "Start Test". Delete the other phases. On the result screen, hide lessons with no question and link each weak lesson. Mark the selected wrong option with a red border and an X. Remove "Great job!".
- How to check: Question 1 appears after one click. A wrong answer shows the selected option and the correct option.
- Size: S
- Evidence: code; screenshot study-practice-tests-1--default--phone.png, study-practice-test--results--phone.png, study-practice-test--answer-wrong--phone.png

#### BMP-24: Speed Round starts at once and does not show the correct answer

- Severity: confuses
- App and route: bus-math-v2, `/student/study/speed-round`
- File:line: `components/student/SpeedRoundGame.tsx:37,181-215`; `components/student/SpeedRoundGame.tsx:36-37`
- Also reported as: BMS-24 (Speed Round part)
- Now: The 90-second timer runs when the page opens. A wrong answer colours the card red for 0.8 seconds. The correct definition is not marked.
- Change: Add a "Start" screen. Mark the correct and the selected option before the next question.
- How to check: The timer waits for Start. A wrong answer shows the correct one.
- Size: S
- Evidence: code; screenshot study-speed-round--default--phone.png (timer runs on load)

#### BMP-19: Many calculation questions contain the answer

- Severity: confuses
- App and route: bus-math-v2, unit 2 and 3 phase 3 and 5 checks (and similar ones)
- File:line: `lib/curriculum/published-manifest.ts:1925-1950` (quiz builder) and the check data in `lib/curriculum/workbooks/`
- Now: "A business receives a cash investment of 3,500. What amount must it credit to Capital?" The answer is 3500. The same applies to "A shop pays $724 in cash for rent. How much does it credit to Cash?", "450 of supplies on credit" and "$1,750 in advance".
- Change: Ask for the decision, not the given number: choose the account and the side (select lists), or add a calculation (part payment, two events). The product owner must approve new item text.
- How to check: No question has an answer that is the only number in its text.
- Size: M
- Evidence: code (manifest)

#### BMS-18: Daily Practice has no link

- Severity: confuses
- App and route: bus-math-v2, `/student/practice`
- File:line: app/student/practice/page.tsx:12; app/student/dashboard/page.tsx:70-80; components/student/StudyHubHome.tsx:143-225
- Now: No page or menu links to Daily Practice. A student needs the URL. The card title is the family key in capitals.
- Change: Add "Daily Practice" with the due count to the dashboard and the Study Hub. Use a readable title for each family.
- How to check: A student can open Daily Practice from the dashboard.
- Size: M
- Evidence: code; screenshot student-home--default--laptop.png, student-practice--default--phone.png

#### BMS-19: The "Unit Filter" in the Study Hub does not filter the study modes

- Severity: confuses
- App and route: bus-math-v2, `/student/study`
- File:line: components/student/StudyHubHome.tsx:115-225
- Now: Nine stacked unit buttons fill the first phone screen before the study modes. The code links of Matching, Speed Round, Flashcards and Review have no `?unit=`, so the terms come from all units.
- Change: Make the filter one `select`. Add `?unit=N` to the Flashcards, Matching, Speed Round and Review links, and read it in the review session. Put the study modes first.
- How to check: With Unit 3 selected, all terms in Matching belong to unit 3.
- Size: M
- Evidence: code; screenshot new-student-study--empty--phone.png

#### BMS-22: The study pages praise a student who did no work

- Severity: confuses
- App and route: bus-math-v2, study pages
- File:line: components/student/StudyHubHome.tsx:265; components/student/DailyPracticeSession.tsx:128; components/student/BaseReviewSession.tsx:129; components/student/FlashcardPlayer.tsx:23; lib/practice-tests/question-banks.ts (`closing` texts)
- Also reported as: BMP-25 (the end text of Daily Practice only)
- Now: "No weak topics right now—great job!" for a new student. "Great work!" with no problem done. "Great job!" at the end of a practice test with a score of 0. Daily Practice shows "No Problems Due. Great work!" also to a student who did nothing.
- Change: New student: "Study some terms to see your weak topics." Empty queue: "No problems are due." End of test: show the score and the lessons to review. Delete all fixed praise. At the end of a finished Daily Practice session, show "You finished n problems."
- How to check: A new student account shows no praise text.
- Size: M
- Evidence: code; screenshot new-student-study--empty--phone.png, student-practice--default--phone.png, study-practice-test--results--phone.png, student-practice--after-lessons--laptop.png

#### BMS-25: The study pages have different headers and most have no way back

- Severity: confuses
- App and route: bus-math-v2, `/student/study/*`, `/student/practice`
- File:line: components/student/FlashcardPlayer.tsx:14-20; MatchingGame.tsx:199-213; SpeedRoundGame.tsx:290-305; ProgressDashboard.tsx:112; ExportPage.tsx:135
- Now: Flashcards has no heading. Only the practice test pages have a back link. "SRS Review" and "Flashcards" are the same screen with two names; "SRS" is not explained.
- Change: Use one header component: "Study Hub" back link, title, one line. Rename "SRS Review" to "Due review", or remove it and keep Flashcards.
- How to check: Each study page has a title and a back link at the same place.
- Size: M
- Evidence: code; screenshot study-flashcards--default--laptop.png, student-practice--default--phone.png, study-practice-tests-1--default--phone.png

#### BMS-26: Study progress shows a fixed "Current Streak 0" and other weak data

- Severity: confuses
- App and route: bus-math-v2, `/student/study/progress`, `/student/study/export`
- File:line: components/student/ProgressDashboard.tsx:93-113, 163, 200-230; components/student/SpeedRoundGame.tsx:113; components/student/MatchingGame.tsx:127; components/student/ExportPage.tsx:80-200
- Now: After two Speed Round games, the page shows "Total Terms Studied 0", "Overall Accuracy 0%" and "Current Streak 0". The history on the same page shows "4 terms, 1 correct" two times. The games save only a session, and the totals read only flashcard data. The streak is a constant. History rows have a chevron, but a click does nothing. Export offers JSON and CSV files to students.
- Change: Calculate the totals from the sessions, or name them "Flashcard terms" and "Flashcard accuracy". Remove the streak row and the chevrons. Remove the Export card from the Study Hub.
- How to check: After one game, the totals and the history agree. No value on the page is a constant.
- Size: M
- Evidence: code; screenshot study-progress--after-study--laptop.png, study-export--default--phone.png

#### BMP-10: Daily practice gives no result for the guided accounting equation step

- Severity: confuses
- App and route: bus-math-v2, `/student/practice`
- File:line: `components/student/DailyPracticeSession.tsx:178-181`
- Trace: accounting-equation card > guided step > `handleSubmit` changes the step before the input shows its grade > the input mounts again.
- Now: The student selects "Submit Answer" and a different problem appears. The student does not know if the answer was correct.
- Change: Show "Correct" or "Incorrect" with the calculation, then a "Continue to independent practice" button.
- How to check: A wrong guided answer shows feedback until the student continues.
- Size: S
- Evidence: code

#### BMP-29: A failed phase update shows "Internal server error" under the peer critique

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-8?phase=3`
- File:line: `app/api/phases/complete/route.ts:240` (last catch branch); `convex/api.ts:110-215`; `components/lesson/ActivityRenderer.tsx:414-430`
- Now: After the peer critique save, the page shows "Work saved" and a red "Internal server error". The local server log shows one `completePhaseMutation` stop at the 1-second limit. This is a development server result; check it in a build. The empty workbook below did not cause it: it showed "Choose a category for every highlighted account."
- Change: When the phase update fails, show "Your work is saved. We could not update your progress." with a button that calls only the phase update. Do not show server error text. Do not request a phase update while another required activity has no submission.
- How to check: Force the mutation to fail: the new text shows and the button does not send the critique again.
- Size: S
- Evidence: code; dev server log; screenshot component-spreadsheet-evaluator--group-build-empty-submit--laptop.png

#### BMP-15: The Peer Critique form does not identify the reviewed group

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-8?phase=3`
- File:line: `components/activities/quiz/PeerCritiqueForm.tsx:92,232,267`
- Now: The header says "Partner group". No field asks which group the student reviews. The button changes to "Feedback sent", but the form only saves a submission. "Rate 1-5" does not say what 1 and 5 mean. The selected rating has no `aria-pressed`. The description names a presentation rubric, but the task is a workbook review.
- Change: Add a required field "Group you review". Use "Saved for your teacher". Add "1 = not yet, 5 = complete". Add `aria-pressed`. Use `activity.props.description` as the description.
- How to check: The saved submission contains the group name.
- Size: S
- Evidence: code; screenshot component-peer-critique-form--after-submit--laptop.png

#### BMP-16: Reflection badges say "Courage, Adaptability, Persistence" on script and debrief questions

- Severity: confuses
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-9?phase=3`, `unit-1-lesson-10?phase=3`
- File:line: `components/activities/quiz/ReflectionJournal.tsx` (category badge); `lib/curriculum/generated/unit1-authored.ts:2965`
- Now: "Headline: What is the clearest one-sentence claim" has the badge "COURAGE". The badges have no relation to the question.
- Change: Make `category` optional and remove it from these prompts.
- How to check: No trait badge shows in lessons 1.9 and 1.10.
- Size: S
- Evidence: code; screenshot component-reflection-journal--after-submit--laptop.png

#### BMP-31: Dark mode: other fixed colors hide titles and answers

- Severity: confuses
- App and route: bus-math-v2, lesson 1.4 guided sheet, `/student/study/practice-tests/[unitNumber]`, matching, speed round
- File:line: `components/activities/spreadsheet/SpreadsheetActivity.tsx:116` (`text-gray-900`); `components/student/PracticeTestEngine.tsx:369,387,404`; `components/student/MatchingGame.tsx:220-221`; `components/student/SpeedRoundGame.tsx:316`
- Now: On a dark theme the spreadsheet title is dark on dark. The correct practice test answer, matched tiles and marked speed round answers put light text on pale green or red.
- Change: Use `text-foreground` and `text-muted-foreground`. Add `dark:bg-green-950` and `dark:bg-red-950` variants.
- How to check: With a dark theme, each state is readable.
- Size: S
- Evidence: code (verify on a dark device)

#### BMS-20: The Capstone page shows teacher planning text to students

- Severity: confuses
- App and route: bus-math-v2, `/capstone`
- File:line: app/capstone/page.tsx:176-300
- Now: "Curriculum Bridge", "Students see the throughline...", "Public Products", "Keep the PBL energy alive by reminding students...", "students step into her decision-making", "Please publish lessons to populate this page." Three large grids repeat the units (9 cards, 9 questions, 4 story blocks) before the quality standards.
- Change: Order: what you make, when, how it is scored, the capstone lesson button, the three PDFs. Then the unit list as one compact table. Move or delete the driving questions and story blocks. Write to the student ("you"). Empty state: "Capstone details are not available now. Try again later."
- How to check: No text on the page talks about students in the third person, and "PBL", "publish" are absent.
- Size: M
- Evidence: code; screenshot capstone--signedout--phone.png

#### BMS-21: Capstone PDF buttons give a raw error to signed-out visitors

- Severity: confuses
- App and route: bus-math-v2, `/capstone`, `/capstone/rubrics`
- File:line: app/capstone/page.tsx:137-155; app/api/pdfs/[pdfName]/route.ts:13-17
- Now: A public page offers three "Download" buttons. A signed-out click shows a JSON error `Unauthorized`.
- Change: For a signed-out visitor, show "Sign in to download" with a redirect back to the page. Use a plain `<a>` for file links. Use a same-site path only.
- How to check: Click each button while signed out. A sign-in page opens, not JSON.
- Size: M
- Evidence: code

#### BMT-3: The dashboard repeats the same counts and hides the next action

- Severity: confuses
- App and route: bus-math-v2, /teacher and /teacher/dashboard
- File:line: components/teacher/TeacherDashboardContent.tsx:139-340
- Now: The header has 8 buttons of equal weight. Three metric cards are above four more cards with the same numbers. "Active Students" shows all students. "Completed Lessons" shows students at 100%. Each student has two badges with the same meaning ("At Risk" and "Needs Attention"). Then a full course grid repeats `/teacher/gradebook`. The page never shows how many workbooks wait for review. There is no name search and no class filter. The header buttons take two rows on a laptop and six rows on a phone. Two buttons are solid green. On a phone, the first student is about two screens down.
- Change: Put "N workbooks to review" first, as one link. Keep one row of filter buttons with counts ("At Risk 4"). Delete both card grids, the "Needs Attention" badge, the course grid and the two subtitle sentences. Add a name search and a class select. Group the other buttons: "Reports" (gradebook, competency, skills, practice) and "Accounts" (create, import, export). Change the heading to "Teacher dashboard".
- How to check: The first screen on a laptop shows the review count and student names. Each number appears one time.
- Size: M
- Evidence: screenshot teacher-dashboard--teacher--laptop.png, teacher-dashboard--teacher--phone.png

#### BMT-2: The "At Risk" rule marks almost every student for much of the course

- Severity: confuses
- App and route: bus-math-v2, /teacher
- File:line: lib/teacher/intervention.ts:27,82; lib/teacher/student-detail.ts `buildGuidance`
- Now: "At Risk" means less than 50% of all published course phases. In the first half of the year, a student who is on schedule is "At Risk". The student page says "below the current course pace", but the code has no pace. The test student has 4.6% and is "At Risk" on the day of the activity. The page says "below the current course pace and likely needs teacher follow-up".
- Change: Show facts that need action: "No activity in 7 days", "Workbook waits for review", "Skill needs revision". Or compare each student with the class median. Remove the words "below the current course pace".
- How to check: A class that is all on the same early lesson shows no "At Risk" students.
- Size: M
- Evidence: screenshot teacher-dashboard--teacher--laptop.png, teacher-student-detail--teacher--laptop.png

#### BMT-31: Course gradebook is empty after a student did work

- Severity: confuses
- App and route: bus-math-v2, /teacher/gradebook and the dashboard "Course Overview"
- File:line: components/teacher/CourseOverviewGrid.tsx:146-165; convex/teacher.ts:325-355
- Now: All nine unit cells show "—", but the same student has 21 completed phases, a 5/5 exit ticket and a workbook that waits for review. The grid shows only mastery values from `student_competency`. It has no key and does not say that it is mastery. The pictures use local test data, and a build with mastery records can differ.
- Change: Show for each unit the lessons completed and the number of items that wait for review. Show mastery as a second, labeled value. Empty text: "No scores yet".
- How to check: A unit with completed work does not show "—" only.
- Size: M
- Evidence: screenshot teacher-gradebook--teacher--laptop.png, teacher-unit-1--teacher--laptop.png

#### BMT-13: The submission dialog is full of internal data and repeats itself

- Severity: confuses
- App and route: bus-math-v2, unit gradebook, cell dialog
- File:line: components/teacher/SubmissionDetailModal.tsx:124,363,411,551,1040-1180
- Now: The teacher sees component keys ("spreadsheet-evaluator"), part IDs, "Normalized:", "Show raw answers" with field keys, JSON text, tag slugs, "Scaffold", "reveals", "Artifact", "Mixed / unspecified" and "(earlier lesson version N)". Six summary chips are above a "Submission Snapshot" card with the same completion, score and hint counts. "Attempt N" shows twice in each card. The student work is below all of this. The footer says "Read-only evidence review", but the teacher grades here. The score line says "x / y correct" for points. The picture confirms this. The first screen shows 6 chips and the snapshot card, and no student answer. The "Scaffold" chip is cut off. "Mode" reads "worked example" on the "All" tab, and the score 29/41 includes all modes. The "Misconceptions" box is empty. The first item says "No parts recorded" above a disabled "Show raw answers". The chip says "Attempt 2" and the first card says "Attempt 1".
- Change: Show one summary line: "Completed 4 of 6 parts, score 8/10, submitted date". Delete the snapshot card, the footer, component keys, "Normalized" and raw answers. Use question numbers and plain mistake names. Put work that waits for review first. Leave worked examples out of the score. Hide empty boxes and disabled buttons.
- How to check: A submitted workbook is visible without scroll on a laptop. No key or slug is visible.
- Size: M
- Evidence: screenshot teacher-unit-1-gradebook--cell-detail--laptop.png, teacher-unit-1-gradebook--cell-detail--phone.png

#### BMT-16: The grade form has three save actions and hard-to-read evidence

- Severity: confuses
- App and route: bus-math-v2, /teacher/workbooks and the cell dialog
- File:line: components/teacher/WorkbookGradeReview.tsx:150-200,225-231,320-375; app/teacher/workbooks/PendingWorkbookReview.tsx:69-72
- Now: "Approve preliminary grade", "Save criterion scores" and "Save teacher grade" show together, with a warning about "skill credit". A six-column cell table comes before the rubric and can list cells in any order. Each rubric row repeats "Required cells" and "Cited cells". The retry box starts with "The previous request may have incurred a charge even if no grade appeared." The pictures show 24 table rows before the rubric, and only 6 rows matter. Cell A8 comes before B5. Failed rows read 'Expected "12960", got ""'. Without an AI grade, two save buttons show. On a phone, the "Check result" column is cut off.
- Change: One primary button: "Approve" when there is no edit, else "Save grade". Put "Enter a total only" behind a closed disclosure with one sentence. Sort cells by row and column, show failed cells first, and hide "Row label" in favor of a label beside the cell name. Put each rubric score next to its cells. Retry text: "Ask for an AI grade again. This can cost money." Show only rubric cells first; put other cells behind "Show the full workbook". For a blank cell, write "Blank. Expected 12960".
- How to check: One primary button is visible. The retry note is two short sentences.
- Size: M
- Evidence: screenshot teacher-workbook-review--teacher--laptop.png, teacher-workbook-review--teacher--phone.png

#### BMT-15: Workbook review moves to the next student with no confirmation

- Severity: confuses
- App and route: bus-math-v2, /teacher/workbooks
- File:line: app/teacher/workbooks/PendingWorkbookReview.tsx:96-99; app/teacher/workbooks/page.tsx:27-28,79
- Now: After "Save", the page shows a different student. No message says that the grade is saved. A capstone leaves the queue after the grade, and the live defense form leaves with it. The empty page says only "No workbooks need review." It gives no way to correct a saved grade.
- Change: Show "Saved: {name}, 8 of 10" with "Open again" and "Next workbook". For a capstone without a defense record, keep it open or list it under "Defense not recorded". In the empty state, add "To correct a grade, open the gradebook" with a link.
- How to check: After save, the student name and grade are confirmed. A graded capstone is still easy to find for the defense.
- Size: M
- Evidence: screenshot code

#### BMT-17: Gradebook cells have no key and become very wide

- Severity: confuses
- App and route: bus-math-v2, /teacher/units/[n], /teacher/gradebook
- File:line: components/teacher/GradebookGrid.tsx:66-105,170-330; components/teacher/CourseOverviewGrid.tsx:150-170
- Now: Each cell has a percentage, "IP", "A: x/y" or the full activity title with "Pending teacher review" and "Live defense". The grid does not explain the percentage, the colors or "IP". The columns are "L1" to "L10" with the title only on hover. The sticky name column also holds the actions button and takes much of a phone screen. On the test data, every percentage is "—", also in a green cell with a 5/5 score. A 0/7 unit test is yellow. The unit test label shows codes ("ACC-1.1 to ACC-1.7"). On a phone the cells are tall, narrow text columns.
- Change: In the cell, show the score (not the mastery dash) and one icon for "needs review" or "defense missing". Color a failed score red. Add a one-line key above the grid. Add a "Needs review" filter. Put the full titles in the dialog. On a phone, move the actions button to the student page.
- How to check: A 0/7 cell is not yellow. No cell shows a lone dash above a score. The key explains each mark.
- Size: M
- Evidence: screenshot teacher-unit-1--teacher--laptop.png, teacher-unit-1--viewport--phone.png, teacher-unit-8--teacher-empty--laptop.png

#### BMT-6: New and changed students do not appear until a page reload

- Severity: confuses
- App and route: bus-math-v2, /teacher, /teacher/gradebook
- File:line: components/teacher/TeacherCreateStudentDialog.tsx:161; TeacherBulkImportDialog.tsx (success path); components/teacher/CourseOverviewGrid.tsx:35; TeacherStudentActions.tsx:158
- Now: After create or import, the roster and counts do not change. After a rename or deactivation, the dashboard student list, counts and CSV export keep the old data.
- Change: Call `router.refresh()` after each account change. In `CourseOverviewGrid`, apply updates on top of the `rows` prop (as `GradebookGrid` does), not on a `useState` copy.
- How to check: A new student appears in the list without a reload.
- Size: M
- Evidence: code

#### BMT-7: Password reset runs without confirmation and the dialog is hard to use

- Severity: confuses
- App and route: bus-math-v2, gradebook tables, menu "Reset Password"
- File:line: components/teacher/TeacherStudentActions.tsx:51-83,113,186,218-236
- Now: One menu click replaces the password at once. The dialog has no copy button and no print button. Escape does not close it. Focus does not move into it.
- Change: Ask "Reset the password for {name}?" first. Show username and new password with "Copy" and "Print card". Use the project dialog component, with focus trap and Escape.
- How to check: Cancel keeps the old password. The dialog works with the keyboard only.
- Size: S
- Evidence: code

#### BMT-9: The lesson plan shows raw Markdown and omits activities and videos

- Severity: confuses
- App and route: bus-math-v2, /teacher/units/[n]/lessons/[id]
- File:line: components/teacher/TeacherLessonPlan.tsx:388-410; lib/curriculum/published-lesson-presentation.ts `toPublishedContentBlock`
- Now: Markdown goes into a `<p>`, so the teacher sees `##` and `**` (published lesson text has both). Only "markdown" and "callout" blocks render. Activity, video and image blocks are empty. An empty section can show "Content coming soon." The picture shows "##", "###" and "**" in phases 1 to 6. The guided practice phase shows text only, with no activity. The lesson text is local seed data.
- Change: Use the Markdown renderer that the student lesson uses. For an activity, show its title and a "Preview as student" link. Show videos and images. Do not show "Content coming soon."
- How to check: A lesson with a heading and an activity shows a formatted heading and the activity name.
- Size: M
- Evidence: screenshot teacher-unit-1-lesson--teacher--laptop.png

#### BMT-8: The lesson plan is generic text that is the same on every lesson

- Severity: confuses
- App and route: bus-math-v2, /teacher/units/[n]/lessons/[id]
- File:line: components/teacher/TeacherLessonPlan.tsx:68-73,416,424-506,511-604
- Now: Every lesson shows the same "Teaching Strategies", "Differentiation Strategies" ("Research extensions"), "Required Materials" ("Sticky notes", "Exit ticket forms", "Video playback") and, under each phase, the same "Teaching Tips" ("Thank students for engagement"). None of it comes from the lesson. Default phase times can disagree with the phase badge. "Key Concepts" shows the one word "curriculum" (default tag, lib/curriculum/published-manifest.ts:682). Phase badges and "Timing Guidance" disagree (10 min and "3-5 minutes").
- Change: Delete `pedagogicalApproach`, "Differentiation Strategies", "Required Materials" and `TeacherGuidance`. Keep objectives, the phase list with real minutes and content, and the workbooks. Delete "Key Concepts" when the only tag is "curriculum".
- How to check: Two different lessons show no identical guidance blocks.
- Size: S
- Evidence: screenshot teacher-unit-1-lesson--teacher--laptop.png, teacher-unit-1-lesson--teacher--phone.png

#### BMT-11: The lesson class results show wrong student counts

- Severity: confuses
- App and route: bus-math-v2, lesson page, class error summary
- File:line: convex/teacher.ts:1104; packages/practice-core/src/practice/error-analysis/index.ts:168,270,295
- Trace: `studentIdMap` uses `activityId` as the key, so each new student replaces the previous one; `studentProfiles` has one row for each submission.
- Now: "Students" shows the number of submissions, not students. The "N students" count of a misconception is also wrong. The picture shows "Students 4" for a class of 1 student. It also shows "explanation 0/2 correct, 0%" for answers that wait for teacher review, so "Class Accuracy 50%" is too low (lib/practice/grading/accounting-equation-event.ts:298-303; packages/practice-core/src/practice/error-analysis/index.ts:213).
- Change: Pass the student ID with each submission. Count unique student IDs. Do not count a part that waits for manual review. Show "N wait for review".
- How to check: Two students with two activities each show "Students 2".
- Size: M
- Evidence: screenshot teacher-unit-1-lesson--teacher--laptop.png, code

#### BMT-12: The class results use internal IDs and promise a feature that does not exist

- Severity: confuses
- App and route: bus-math-v2, lesson page
- File:line: components/teacher/LessonErrorSummary.tsx:132,247-325
- Now: "Per-Part Accuracy" lists raw part IDs. Tags without a catalog entry show as slugs such as `depreciation-schedules:ddb-year1`. A card says "AI Insights" and "suggested interventions" are in the submission view. That view has no such content. The list has no student names. The picture shows about 30 rows such as "cash_purchase.account_categories", "explanation" and "q1".
- Change: Delete the "AI Insights" card. Label parts with activity title and question number. Give each tag a plain label. List the names of the students who missed each part, as links.
- How to check: No slug or part ID is on the page. No text mentions AI Insights.
- Size: M
- Evidence: screenshot teacher-unit-1-lesson--teacher--laptop.png

#### BMT-29: Teacher lesson page scrolls sideways on a phone

- Severity: confuses
- App and route: bus-math-v2, /teacher/units/[n]/lessons/[id]
- File:line: components/teacher/TeacherLessonPlan.tsx:178-245
- Now: The page is 748 px wide on a 390 px phone. The lesson header card is one non-wrapping `flex` line: title, "Jump to:", a select with `min-w-[280px]`, duration and two arrows. The title breaks into one word on each line. The other content stays in the left half.
- Change: Use `flex flex-col gap-3 md:flex-row` on the card and the left group. Use `w-full md:min-w-[280px]` on the select.
- How to check: At 390 px, `scrollWidth` is 390.
- Size: S
- Evidence: screenshot teacher-unit-1-lesson--teacher--phone.png

#### BMT-28: Teacher SRS page scrolls sideways on a phone

- Severity: confuses
- App and route: bus-math-v2, /teacher/srs
- File:line: components/teacher/srs/StrugglingStudentsPanel.tsx:135-187; components/teacher/srs/TeacherSRSDashboardClient.tsx:224
- Now: The page is 573 px wide on a 390 px phone. The two lower cards go past the screen, and the header and footer stop at 390 px. Cause: each student row is one `flex` line with no wrap (name, badge, four numbers, button). The grid item has no `min-w-0`, so the row sets the width of the column, also for "Weak Families".
- Change: Add `flex-wrap gap-3` to the row and to the inner stats group. Add `min-w-0` to both grid cards.
- How to check: At 390 px, `document.documentElement.scrollWidth` is 390.
- Size: S
- Evidence: screenshot teacher-srs--teacher--phone.png

#### BMT-14: The dialog does not take focus and its empty state never shows

- Severity: confuses
- App and route: bus-math-v2, unit gradebook, cell dialog
- File:line: components/teacher/SubmissionDetailModal.tsx:877-880,946-956,998,1158-1178
- Now: Focus stays on the table behind the dialog, and Tab moves behind it. The close button effect runs one time while the spinner shows, so it never focuses. A tab with no work shows only a title, because `flatMap(...) || <No submissions>` always gets an array. The four tab buttons do not wrap on a phone. The loading screen has no label and no close button. The pictures also show no dim layer behind the dialog (line 961), so the page looks active. On a phone, the "Assessment" tab is cut off.
- Change: Use the project dialog component (focus trap, return focus). Test `length` and show "No {tab name} work yet". Wrap the tabs. Add "Loading" and a close button. Add the dim layer that the other dialogs use.
- How to check: After open, Tab stays in the dialog. An empty tab shows the message.
- Size: S
- Evidence: screenshot teacher-unit-1-gradebook--cell-detail--laptop.png, teacher-unit-1-gradebook--cell-detail--phone.png, code (focus, empty state)

#### BMT-10: The lesson page has two headings, a wrong description and dead arrow buttons

- Severity: confuses
- App and route: bus-math-v2, /teacher/units/[n]/lessons/[id]
- File:line: components/teacher/TeacherLessonPlanPageContent.tsx:89-106; components/teacher/TeacherLessonPlan.tsx:178-245
- Now: The lesson title shows twice in two `h1` headings. The subtitle says "Use this to direct students back into the published lesson sequence". The empty state says "curriculum publishing catches up". Previous and Next stay enabled on the first and last lesson and do nothing. The picture confirms the two headings and the subtitle.
- Change: Keep one `h1`, "Unit N, Lesson M: title". Delete the subtitle. Disable or hide the arrow that has no target, and add `aria-label`. Empty text: "This lesson has no content to show."
- How to check: One `h1`. Previous is disabled on Lesson 1.
- Size: S
- Evidence: screenshot teacher-unit-1-lesson--teacher--laptop.png, code

#### BMT-19: Practice analytics show wrong or misleading measures

- Severity: confuses
- App and route: bus-math-v2, /teacher/srs
- File:line: lib/srs/teacher-analytics.ts:100,197,237; components/teacher/srs/ClassHealthCard.tsx:63; components/teacher/srs/StrugglingStudentsPanel.tsx:105-112
- Now: "Retention Rate" is the share of cards with at least one review. "Struggling Students" lists up to 10 students, also with 0 overdue and "On Track". It counts as overdue a card that is due today. When the load fails or has no data, it says "No students with struggling cards right now. Great news!" The picture shows the test student under "Struggling Students" with an "On Track" badge, 0 overdue, 0 cards and a "Reset Card" button. "Retention Rate" is 0.0% with 0 cards.
- Change: Rename the measure to "Cards practiced". List only students above the threshold. Use the same day limit in both cards. Do not show the panels when the load fails. Empty text: "No student has overdue practice." Show "No practice yet" when there are no cards.
- How to check: A student with no overdue card and no "Again" answer is not listed.
- Size: M
- Evidence: screenshot teacher-srs--teacher--laptop.png

#### BMT-20: Practice analytics use spaced-repetition jargon

- Severity: confuses
- App and route: bus-math-v2, /teacher/srs
- File:line: components/teacher/srs/*.tsx; app/teacher/srs/page.tsx
- Now: "SRS", "Weak Families", "Problem Family", "Cards", "Again Rate", "Avg", "Reset Student Card". A teacher with no class reads "Create a class", but no page has that control (classes appear when a student account is created). One "Class Health" card sits alone in a three-column row.
- Change: Page name "Review practice". "Topics to reteach", "Missed", "Overdue reviews", "Restart this topic". Empty text: "Add students on the dashboard to see practice results", with a link. Make the class card full width.
- How to check: The words "SRS", "family" and "card" are not on the page.
- Size: M
- Evidence: screenshot teacher-srs--teacher--laptop.png, code (no-class state)

#### BMT-21: The competency pages show codes, not skills

- Severity: confuses
- App and route: bus-math-v2, /teacher/competency, /teacher/students/[id]/competency
- File:line: components/teacher/CompetencyHeatmapGrid.tsx:95-110,140-148; app/teacher/competency/CompetencyHeatmapClient.tsx:46-56; convex/seed.ts:126; components/teacher/StudentCompetencyDetailGrid.tsx:40-90
- Now: Column headings are codes such as "ACC-1.1", each with the word "Curriculum" under it. No heading gives the skill name. The legend is a long sentence with low-contrast color words. Cells react to a click only with the mouse and open the same page as the name. The detail table is not sorted by need. The picture shows 85 code columns, about 12 visible on a laptop, all "—". The detail table has 86 rows, all "—", and is about 19 phone screens long. It names the capstone "Unit 9" (StudentCompetencyDetailGrid.tsx:83). The other pages say "Capstone".
- Change: Show a short skill title, grouped by unit. Remove the category. Make the legend four chips. Delete "Click a student row or cell…". Sort the detail table with the lowest mastery first. Use `formatCurriculumSegmentLabel`. Collapse units that have no data.
- How to check: A teacher can name each column without the detail page.
- Size: M
- Evidence: screenshot teacher-competency--teacher--laptop.png, teacher-student-competency--teacher--laptop.png, teacher-student-competency--teacher--phone.png

#### BMT-22: Skill progress shows one student and only units 1 to 8

- Severity: confuses
- App and route: bus-math-v2, /teacher/skills
- File:line: components/SkillProgressView.tsx:29,50-80
- Now: The teacher must select each student in turn to find who needs help. The Capstone unit is not in the select. The other teacher pages use "standard", "competency" and "skill" for overlapping views with different numbers. The picture shows "Teacher review pending" on two skills with no link to the review. A banner says "Skill practice is off" (local test setting; a build can differ).
- Change: Add a class view first: each skill with the count of students who need revision, with names. Put this page and competency under one "Skills" entry. State if the Capstone has no skills. Link "Teacher review pending" to the workbook or submission.
- How to check: A teacher finds all students who need revision in one screen.
- Size: L
- Evidence: screenshot teacher-skills--teacher--laptop.png, teacher-skills--teacher--phone.png

#### BMT-23: Account creation accepts empty names and import gives weak control

- Severity: confuses
- App and route: bus-math-v2, /teacher, "Create Student" and "Bulk Import"
- File:line: components/teacher/TeacherCreateStudentDialog.tsx:142,205-295; components/teacher/TeacherBulkImportDialog.tsx:116,285-320
- Now: "Create student account" with empty fields makes an account named "student". After success the buttons still read "Cancel" and "Create student account". In the import review, the usernames look like plain text, with no input border or label, and a row cannot be removed. The limit of 100 names shows only after submit. The text says "normalized", "roster conflicts", "profiles", "Processing batch...".
- Change: Require a first name or a display name. After success show "Done" and "Add another". Give each username input a border and an `aria-label`, add "Remove row", and check the limit at "Next". Use plain text: "Check the usernames. A number is added if a name is taken."
- How to check: Empty submit shows an error. 101 names stop at the first step.
- Size: M
- Evidence: code

#### BMT-32: A teacher with no students sees a filter message

- Severity: confuses
- App and route: bus-math-v2, /teacher
- File:line: components/teacher/TeacherDashboardContent.tsx:267-271
- Now: A dashboard with no students shows seven zero cards, "No students match the All filter right now." and a second empty box "No students found in this gradebook."
- Change: With no students, show one box: "You have no students yet." with "Create student" and "Bulk import". Hide the cards, filters and course grid.
- How to check: A new teacher account shows one empty state with two actions.
- Size: S
- Evidence: screenshot admin-teacher-dashboard--admin--laptop.png (same component for a teacher with no students), code

### Polish (21)

#### BMS-32: Lesson and activity status messages are noisy or untrue

- Severity: polish
- App and route: bus-math-v2, lesson pages
- File:line: components/lesson/ActivityRenderer.tsx:327, 375-412
- Now: A red "Required" badge looks like an error. "Saving your progress and updating your achievements." (the app shows no achievements). "Activity completed! Activity already completed. Next phase unlocked!" also on the last phase. Activity titles are the lesson title plus "practice" or "check".
- Change: Neutral badge. One message: "Saved." plus the score. Titles: "Practice", "Workbook", "Check".
- How to check: On the last phase no "Next phase" text appears.
- Size: S
- Evidence: code; screenshot lesson-u6-l4-phase3--teacher-view--laptop.png, component-comprehension-quiz--after-wrong--phone.png

#### BMP-22: Activity headers repeat titles and add filler or false lines

- Severity: polish
- App and route: bus-math-v2, all lesson activities
- File:line: `components/lesson/ActivityRenderer.tsx:323-332`; `components/activities/quiz/ComprehensionCheck.tsx:200-225`; `components/activities/quiz/FillInTheBlank.tsx:75,188,252`; `components/student/LessonRenderer.tsx:275`
- Now: The student reads the activity card title and then the component title, below the phase title. Components add a mode badge, "Purpose", "Time" and "Save Progress". Fill-in-the-blank says "Auto-saved locally", which is false, shows a character count, and shows "Independent practice" on a guided task. On a phone the quiz title shows one word on each line. The lesson 1.1 quiz text says "You can retry once" and "Each retry randomizes the answer order" (`lib/curriculum/generated/unit1-authored.ts:148`); both are false.
- Change: Keep one title and one instruction. Remove the mode badge, Purpose, Time, Save Progress and character counts. Remove the false retry sentences.
- How to check: One heading above each activity.
- Size: M
- Evidence: code; screenshot component-comprehension-quiz--after-wrong--phone.png, component-fill-in-the-blank--after-wrong--laptop.png, component-peer-critique-form--after-submit--laptop.png

#### BMS-43: The help button covers lesson content on a phone

- Severity: polish
- App and route: bus-math-v2, lesson pages
- File:line: components/student/LessonChatbot.tsx:94
- Now: A round chat button with no label floats on the right side and lies on the phase card. When open, "Lesson Helper" covers the lower half of the screen.
- Change: Put a "Lesson help" button in the lesson header or below the phase content. Keep the panel as it is.
- How to check: At 390 px no floating control covers lesson text.
- Size: S
- Evidence: screenshot lesson-u1-l1-phase1--student--phone.png, lesson-help--open--phone.png

#### BMS-42: Carousel arrows cover the card text on a phone

- Severity: polish
- App and route: bus-math-v2, `/`, `/curriculum`
- File:line: components/ui/carousel.tsx:71, 82
- Now: The arrows lie on the unit title and description, for example "Launch Unit" on the home page.
- Change: Replace the carousels with a vertical list (BMS-3 does this for `/curriculum`).
- How to check: At 390 px no control covers text.
- Size: S
- Evidence: screenshot home--signedout--phone.png, curriculum--default--phone.png

#### BMP-33: "All caught up!" shows a failure icon

- Severity: polish
- App and route: bus-math-v2, `/student/study/flashcards`, `/student/study/review`
- File:line: `components/student/BaseReviewSession.tsx:150`
- Now: A large X in a circle is above "All caught up!" and "No Terms Due". It looks like a failure.
- Change: Use `CheckCircle2`, or no icon.
- How to check: The empty state has no X.
- Size: S
- Evidence: code; screenshot study-review--after-lessons--laptop.png, study-flashcards--default--phone.png

#### BMS-41: Study mode card text touches the card edge

- Severity: polish
- App and route: bus-math-v2, `/student/study`
- File:line: components/student/StudyHubHome.tsx:153, 162, 171, 180, 189, 198, 207-209
- Now: Each description sits outside the card padding. It starts at the left edge of the card, to the left of the icon and title.
- Change: Put each `CardDescription` inside its `CardHeader`.
- How to check: Icon, title and description have the same left edge.
- Size: S
- Evidence: screenshot new-student-study--empty--phone.png

#### BMS-40: The preface is wider than a phone

- Severity: polish
- App and route: bus-math-v2, `/preface`
- File:line: components/activities/simulations/CashFlowChallenge.tsx:766; app/preface/page.tsx:294-297
- Now: The page is 401 px wide at 390 px. The cash flow panel is wider than the quiz card above it. The probable cause is the credit row with a label and two buttons that cannot wrap. This cause was not measured.
- Change: Add `flex-wrap` to the credit row and `min-w-0` to the two grid children of the preface.
- How to check: At 390 px the preface page width is 390 px.
- Size: S
- Evidence: screenshot preface--signedout--phone.png

#### BMP-21: The equation panel shows internal text and a live typing log

- Severity: polish
- App and route: bus-math-v2, `/student/lesson/unit-1-lesson-1?phase=3` and `4`
- File:line: `components/activities/shared/AccountingEquationLayout.tsx:350-385`
- Now: "Enter the missing term directly in the equation workbench." There are three terms, not one. A grey box shows "Ending Assets amount updated to 8" while the student types. An "Equation check" panel checks nothing. Each input has the placeholder "0".
- Change: Remove the footer and the check panel. Keep the announcement as `sr-only`. Remove the placeholder.
- How to check: The panel shows only the given facts and three inputs.
- Size: S
- Evidence: code; screenshot component-accounting-equation-event--after-wrong--laptop.png, component-accounting-equation-event--reloaded-after-wrong--laptop.png

#### BMP-25: Daily practice feedback differs between the three input types

- Severity: polish
- App and route: bus-math-v2, `/student/practice`
- File:line: `components/student/answer-inputs/NormalBalanceInput.tsx:130`; `components/student/answer-inputs/AccountingEquationInput.tsx`; `components/student/DailyPracticeSession.tsx:115-135`
- Now: Classification shows the expected category. Normal balance shows only "Incorrect". The equation shows only "Expected: n", with no calculation.
- Change: Show the expected side and one reason line in all three.
- How to check: Each wrong answer shows the expected value and a reason.
- Size: M
- Evidence: code

#### BMS-34: Search results give no place, and there is no 404 page

- Severity: polish
- App and route: bus-math-v2, `/search`, any unknown URL or lesson slug
- File:line: app/search/page.tsx:36-60; app/ (no `not-found.tsx`)
- Now: An unknown URL shows only "404 | This page could not be found." with no link in the page. In the code, a search result has no unit or lesson number, the count shows "1 results", and 0 results give no help.
- Change: Show "Unit N · Lesson M" on each result, correct the plural, and on 0 results link to Curriculum and Glossary. Add `app/not-found.tsx` with links to Dashboard and Curriculum.
- How to check: Open `/student/lesson/x`. Two links appear.
- Size: M
- Evidence: code; screenshot unknown-url--signedout--laptop.png

#### BMS-33: Skill progress starts at Unit 1 and uses internal terms

- Severity: polish
- App and route: bus-math-v2, `/student/skills`
- File:line: components/SkillProgressView.tsx:12-22, 30, 143, 237
- Now: The page opens Unit 1. It shows "Skill practice is off. You can still review lesson results.", "No evidence yet" on six of seven skills, and "Teacher review pending".
- Change: Open the unit of the current lesson. Use "Not started", "Graded", "Memory estimate", "Practice is not open. You can see lesson results."
- How to check: A student in unit 3 sees unit 3 first.
- Size: M
- Evidence: code; screenshot student-skills--with-progress--phone.png

#### BMS-30: The footer adds teacher links and an empty column to student pages

- Severity: polish
- App and route: bus-math-v2, all pages
- File:line: components/footer.tsx:3-28 (the "Support" section is at components/footer.tsx:21-24)
- Also reported as: BMT-30 (the empty "Support" heading only)
- Now: A "Support" heading has no links. "Teacher Resources" shows on lesson and game pages of a student. The link text is not visible (BMS-36).
- Change: Remove "Support". Show teacher links only to teacher and admin roles. Add "Curriculum".
- How to check: A student sees no empty heading and no teacher link.
- Size: S
- Evidence: code; screenshot search--signedout--laptop.png, study-flashcards--default--laptop.png

#### BMS-31: Sign-in wording differs, and there is no password help link

- Severity: polish
- App and route: bus-math-v2, `/auth/login`, `/auth/forgot-password`
- File:line: components/login-form.tsx:132; components/forgot-password-form.tsx:40-90; packages/app-shell/src/components/UserMenu.tsx:45
- Now: The header button says "Sign in". The page heading and the button say "Login". The account menu says "Log out". The password help page asks for a username only to show one fixed sentence, and the sign-in form does not link to it.
- Change: Use "Sign in" and "Sign out". Add under the password field: "Forgot your password? Ask your teacher to reset it." Redirect `/auth/forgot-password` to sign-in (same-site path only).
- How to check: One verb for sign-in on all pages.
- Size: M
- Evidence: code; screenshot auth-login--signedout--laptop.png, auth-forgot-password--signedout--phone.png

#### BMS-38: Matching and Speed Round draw random content on the server and again in the browser

- Severity: polish
- App and route: bus-math-v2, `/student/study/matching`, `/student/study/speed-round`
- File:line: components/student/SpeedRoundGame.tsx:79-86, 97; components/student/MatchingGame.tsx:42-71; lib/study/utils.ts:9
- Now: The development server reports "Hydration failed" on both pages. The server and the browser shuffle with `Math.random` separately, so the browser replaces the first cards or question. The screenshots do not show the replacement. A build reports this with a shorter message.
- Change: Make the cards and the first question after the page mounts (in an effect, or after the Start button of BMP-24). Show an empty state until then.
- How to check: Open each page in a build. The console has no hydration error.
- Size: S
- Evidence: code; index console log of study-matching--default and study-speed-round--default (development server)

#### BMS-35: Settings repeats account facts

- Severity: polish
- App and route: bus-math-v2, `/settings`
- File:line: app/settings/page.tsx:22-40; components/update-password-form.tsx:120-130
- Now: Username, role and school appear in two cards. The signed-out card says "Sign in to..." two times.
- Change: Remove the repeated box from the password card (keep the password rule). Keep one signed-out sentence.
- How to check: Each fact appears one time.
- Size: M
- Evidence: code; screenshot settings--default--phone.png

#### BMT-24: The printed login card has the wrong labels and can fail without a message

- Severity: polish
- App and route: bus-math-v2, credentials sheet
- File:line: components/teacher/TeacherCredentialsSheet.tsx:32,37-41,97,116,179
- Now: The sheet shows "Generated by Math for Business Operations v2" and an ISO timestamp. It does not show the school or class. The header says "Print or download", but there is no download. A blocked pop-up makes "Print" do nothing.
- Change: Show school, class and date. Delete the footer. Say "Print these for your students". Show "Allow pop-ups to print" when `window.open` fails.
- How to check: The print has no "v2" and no ISO time.
- Size: S
- Evidence: code

#### BMT-25: Teacher pages have no print layout

- Severity: polish
- App and route: bus-math-v2, gradebooks, lesson plan
- File:line: components/teacher/GradebookGrid.tsx:170; CourseOverviewGrid.tsx:66; TeacherLessonPlan.tsx:178
- Now: No `print:` styles exist outside the credentials sheet. A wide grid in a scroll box prints cut off. The lesson plan prints navigation, selects and buttons.
- Change: Hide header, footer and controls in print. Let tables flow in landscape.
- How to check: Print preview shows all columns and no buttons.
- Size: M
- Evidence: code

#### BMT-26: Page frames and names differ between teacher pages

- Severity: polish
- App and route: bus-math-v2, all teacher pages
- File:line: app/teacher/**/page.tsx; app/teacher/course-overview/*/page.tsx
- Now: The back link is "Teacher Dashboard", "Teacher dashboard", "Dashboard", "Back to dashboard" or a breadcrumb. The two course overview pages have no back link and one paragraph each. Heading sizes differ. Each page puts a `<main>` inside the layout `<main>`. The pictures also show different page widths and title styles on skills, gradebook and dashboard.
- Change: One teacher page header component: breadcrumb, `h1`, optional action. Merge the two course overview paragraphs into one page. Use `div` in place of the inner `main`.
- How to check: All teacher pages have the same header and one `main`.
- Size: M
- Evidence: screenshot teacher-pbl-methodology--teacher--laptop.png, teacher-skills--teacher--laptop.png, teacher-gradebook--teacher--laptop.png

#### BMT-27: Status colors have no dark variants

- Severity: polish
- App and route: bus-math-v2, dashboard, gradebooks, analytics, student page, submission dialog
- File:line: components/teacher/TeacherDashboardContent.tsx:110-124,238-272; lib/teacher/gradebook.ts `cellBgClass`; components/teacher/LessonErrorSummary.tsx `accuracyColor`
- Now: In dark mode, chips, cards and cells stay very light. Dark text such as `text-green-700` sits on the dark background.
- Change: Define status color tokens with light and dark values. Use them in one shared helper.
- How to check: In dark mode, no large light block and all status text is readable.
- Size: M
- Evidence: screenshot code (no dark screenshots)

#### BMT-35: The workbook review panel has a black frame and no inner space

- Severity: polish
- App and route: bus-math-v2, /teacher/workbooks?attempt=…
- File:line: app/teacher/workbooks/page.tsx:70
- Now: A black outline surrounds the whole review column, and headings and text touch it. The column is the `#review` target with `tabIndex={-1}`, so it gets the focus outline.
- Change: Put the focus on the `h2` in place of the column, or add `rounded-md p-3 focus:outline-none` to the column.
- How to check: No text touches a border.
- Size: S
- Evidence: screenshot teacher-workbook-review--teacher--laptop.png, --phone.png

#### BMT-34: /dev/component-review fails with HTTP 500

- Severity: polish
- App and route: bus-math-v2, /dev/component-review (development servers only)
- File:line: app/dev/component-review/page.tsx:154-163,273; lib/component-approval/version-hashes.ts:78
- Now: "This page couldn't load". `computeComponentVersionHash` is async, and the page calls it without `await`. `currentHash` is then a Promise, and `.slice` is not a function. A code comment records this. A production build is not affected: line 79 returns "not found" outside development.
- Change: Delete the stale-hash branch (set `currentHash = ""`), or get the hash from the query on the server.
- How to check: The page opens on a development server.
- Size: S
- Evidence: screenshot admin-component-review--admin--laptop.png, INDEX.md console log

## Not checked

- No tablet size.
- No dark-mode pictures. The dark-mode findings come from code only.
- No keyboard-only pass.
- No AI tutor reply, because no provider key was available.
- No production build.
- No right-answer state for the group workbook, the spreadsheet evaluator, or two later tiered checks.
- No mouse drag-and-drop.
- The later-unit lesson was seen in the teacher view only.
- The account dialogs and printing were reviewed from code only.
- Capstone pages outside `app/teacher` were not checked.
- Real published class data was not checked.
