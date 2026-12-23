# UI and UX review: high school math apps

Date: 2026-12-23

Review base commit: 453408b66

## Scope

- `apps/integrated-math-1` (IM1)
- `apps/integrated-math-2` (IM2)
- `apps/integrated-math-3` (IM3)
- `apps/pre-calculus` (PC)
- The shared packages that these four apps use
- Student, teacher, admin, public and sign-in pages

## Method

We read the code. We also looked at screenshots at 390x844 (phone) and 1366x768 (laptop).
The screenshots come from development servers with local test data.
A production build or real data can give a different result.

## Counts after merging

| Severity | Findings |
| --- | ---: |
| blocks a student | 11 |
| confuses | 88 |
| polish | 17 |
| Total | 116 |

## How to read a finding

- Each id is stable. The ids are not in sequence.
- "Also reported as" lists the ids of duplicate findings that this finding replaces.
- A short path without an app folder is in the app that "Apps and route" names.
- The screenshots are on the review computer, in `~/.local/share/ra-ui-review/2026-12-23/shots/`. The repository does not contain them. An evidence path starts in that folder. Ignore a leading `shots/` in a path.
- "Evidence: code" means that no screenshot shows the fault.
- Sizes: S is small, M is medium, L is large.

## 10 changes to make first

1. **HSL-2** (size S): Update the IM3 phase locks after "Mark Complete".
2. **HSL-1** (size M): Give the IM3 lesson complete screen a working exit.
3. **HSH-1** (size M): Make the IM3 SRS (spaced repetition system) Review load the due terms.
4. **HSH-2** (size M): Save the IM3 flashcard, matching and speed round results.
5. **HSL-21** (size M): Fix the raw LaTeX in the IM1 and IM2 lesson math.
6. **HSP-2** (size M): Fix the answer checks that show or accept the answer; do HSP-4 (size M) and HSP-5 (size S) with it.
7. **HSH-34** (size S): Enable the IM3 Flashcards start button on page load.
8. **HSH-12** (size S): Add a phone menu to the shared header.
9. **HST-4** (size M): Fix the HTTP 500 on the IM3 teacher practice review page.
10. **HSH-5** (size L): Give the Pre-Calculus dashboard one clear next step.

Next for teachers: HST-1, HST-2, HST-3

## Differences between the four apps

These points come only from the findings below.

**IM1**

- The footer and the user menu have three links to pages that do not exist (HSH-10).
- Much lesson math shows as raw LaTeX (HSL-21).
- The dashboard shows no lesson progress and no "Continue" (HSL-17).
- The teacher dashboard looks like a landing page (HST-19).

**IM2**

- Some lesson math shows as raw LaTeX or bare brackets (HSL-21).
- The practice page has no entry link (HSH-19).
- Lesson progress bars look full at 0 percent (HSH-38).
- The dashboard puts "Join a class" above the lessons (HSH-41).
- Teacher links look like plain text (HST-36).

**IM3**

- Only IM3 has Study Hub, study games, practice tests and knowledge state (HSH-18).
- Most blockers are in IM3: HSL-2, HSL-1, HSH-1, HSH-2, HSH-34, HSH-16, HSH-4, HST-4, HST-2 and HST-3.
- Student and teacher pages have no side margin on a phone (HSH-37, HST-30).
- A teacher who opens a student lesson gets a 404 page. The other apps redirect to the teacher dashboard (HSL-20).

**PC**

- One dashboard page holds the practice for many topics (HSH-5).
- Lessons have no progress, resume or next lesson (HSL-8).
- Headings and paragraphs have no style (HSH-21).
- Students see source notes, standard codes and system words (HSL-6, HSH-23).
- A new student has no join-class step (HSH-25).

**Settings**

- IM3 changes the password. IM2 changes the theme. PC shows read-only text. IM1 has no settings page (HSH-18).

**Public curriculum**

- IM1 and PC lessons are links. IM2 and IM3 lessons are not links (HSH-26).

**All four apps**

- Phones have no header menu (HSH-12).
- No app has its own complete error and 404 pages (HSH-27).
- No teacher or admin can reset a password (HST-1).

## All findings

## Blocks a student (11)

### HSL-2: IM3 phase locks do not update after "Mark Complete"
- Severity: blocks a student
- Apps and route: IM3 `/student/lesson/[lessonSlug]`
- File:line: LessonRenderer.tsx `handlePhaseStatusChange`, `navPhases`, `stepperPhases`, key handler; PhaseCompleteButton.tsx `handleComplete`
- Trace: Complete phase 1 -> app shows phase 2, whose server status stays "locked" -> click phase 1 -> phase 2 button is disabled in stepper, sidebar and arrow keys -> student cannot return without a page reload.
- What the user sees now: The open phase shows a lock icon. The completed phase has no check mark. The progress bar does not move. "Optional practice" is hidden.
- Exact change: Derive each phase status from server status plus `completedPhases` in the client, or call `router.refresh()` after a successful complete or skip and use the new props.
- How to check: Complete phase 1, open phase 1 again, then open phase 2. Check marks and progress bar update without a reload.
- Size: S
- Evidence: code (test data marked phases complete, so the pictures do not show this)

### HSL-1: IM3 lesson has no working exit after the last phase
- Also reported as: HSP-12
- Severity: blocks a student
- Apps and route: IM3 `/student/lesson/[lessonSlug]`
- File:line: apps/integrated-math-3/components/lesson/LessonRenderer.tsx:~720-745 (`onContinue={() => {}}`); components/lesson/LessonCompleteScreen.tsx
- Trace: Mark Complete on last phase -> `showLessonComplete` -> "Continue" calls an empty function; phase list clicks change nothing.
- What the user sees now: The "Lesson N Complete!" screen has one button, "Continue". The button does nothing. The lesson page also has no link to the dashboard.
- Exact change: Make the button "Next lesson: <number> <title>" with a link to that lesson. Add a second link "Back to dashboard". Add a permanent "Dashboard" back link in the lesson header (`LessonPageLayout`).
- How to check: Complete the last phase. Both links open the correct page.
- Size: M
- Evidence: code (no picture of the completion screen)

### HSH-1: SRS Review always shows "All Caught Up!"
- Also reported as: HSP-1
- Severity: blocks a student
- Apps and route: IM3 `/student/study/review`
- File:line: `apps/integrated-math-3/app/student/study/review/ReviewPageClient.tsx:39`; `packages/core-convex/src/admin.ts:110` (`process.cwd()`); `apps/integrated-math-3/convex/study.ts:101`, `:551`
- Trace: Study Hub → SRS Review → the client component calls a server-only function, which calls `process.cwd()` in the browser → "process.cwd is not a function" → the `catch` sets an empty list. Also, no app code calls `processReview`, the only writer of `due_reviews`.
- What the user sees now: the student always reads "All Caught Up! ... Great job!". No review can ever start.
- Exact change: read due terms on the server (page or route handler) and pass them to the client. Save each rating with `processReview` through a server route that takes the student identity from the session. On a load failure, show "We could not load your reviews" with a Retry button. Do not show praise when nothing was reviewed.
- How to check: rate a term "Again" in Flashcards. Make it due. SRS Review lists the term. Block the request: an error shows.
- Size: M
- Evidence: screenshot shots/integrated-math-3/study-review--default--laptop.png, shots/integrated-math-3/study-review--default--phone.png; console error "process.cwd is not a function" from a development server. A build can show a different message.

### HSH-2: Flashcard, matching and speed round results are not saved
- Severity: blocks a student
- Apps and route: IM3 `/student/study/flashcards`, `/matching`, `/speed-round`, `/review`
- File:line: `apps/integrated-math-3/app/student/study/flashcards/FlashcardsPageClient.tsx:53`; `matching/MatchingPageClient.tsx:76`; `speed-round/SpeedRoundPageClient.tsx:76`; `review/ReviewPageClient.tsx:68`
- Trace: session ends → client component calls server-only `fetchInternalMutation` → it fails → `console.error` only.
- What the user sees now: the student rates cards ("Again", "Easy"). Nothing changes and no message shows.
- Exact change: send results to a server route that takes the student identity from the session. Show "Progress saved" or "Not saved. Retry".
- How to check: finish one session in each mode. A study session record exists for each.
- Size: M
- Evidence: code (the same cause as the HSH-1 console error)

### HSH-34: Flashcards opens with a disabled Start button and "0 cards"
- Also reported as: HSP-34
- Severity: blocks a student
- Apps and route: IM3 `/student/study/flashcards`
- File:line: `apps/integrated-math-3/app/student/study/flashcards/FlashcardsPageClient.tsx:29`, `:175`
- Trace: Study Hub → Start Reviewing → the list of terms starts empty → Start is disabled. Only a new click on the chip that looks selected enables it.
- What the user sees now: "All Modules (76 terms)" looks selected, but the button says "Start Flashcard Session (0 cards)" and is disabled. No text tells the student what to do.
- Exact change: start `sessionTerms` with `allTerms`, as `MatchingPageClient.tsx:40` does.
- How to check: Open the page. The button says "(76 cards)" and starts a session.
- Size: S
- Evidence: screenshot shots/integrated-math-3/study-flashcards--default--laptop.png, shots/integrated-math-3/study-flashcards--default--phone.png

### HSH-16: Matching cards cut definitions and the end screen is a dead end
- Also reported as: HSP-29
- Severity: blocks a student
- Apps and route: IM3 `/student/study/matching`
- File:line: `apps/integrated-math-3/components/student/MatchingGame.tsx:52`, `:141`, `:176`, `:187`; `matching/MatchingPageClient.tsx:133`
- Trace: phone → Matching Game → Start → a definition card shows only its first words → the student must guess the pair.
- What the user sees now: A 3-column grid of square cards with `line-clamp-4`. On a phone, definitions end with "..." ("The highest or lowest point of a parabola,..."), and the student cannot open the rest. The selected card has only a thin border. The button says "All Modules (76 terms)" but a game has 6 pairs. The end screen (code) says "Completion!" with an emoji and no button.
- Exact change: use two columns (terms, definitions) with full text and automatic height. Give the selected card a filled background. Say "6 pairs per game". End with "Pairs: 6. Wrong tries: N", "Play again" and "Back to Study Hub".
- How to check: at 360 px, each definition is complete.
- Size: S
- Evidence: screenshot shots/integrated-math-3/study-matching--after-pick--phone.png, shots/integrated-math-3/study-matching--default--phone.png

### HSH-4: The IM3 curriculum cards are unreadable in dark mode
- Severity: blocks a student
- Apps and route: IM3 `/curriculum`
- File:line: `apps/integrated-math-3/app/curriculum/page.tsx:53`; `apps/integrated-math-3/app/globals.css` (`.dark`, `--foreground: 0.93`)
- Trace: system theme dark (the default) → text becomes near white → the card stays `bg-white`.
- What the user sees now: module titles and lesson names are white on white.
- Exact change: replace `bg-white` with `bg-card`.
- How to check: set the system to dark. All card text is readable.
- Size: S
- Evidence: code (no dark mode screenshot)

### HST-4: IM3 practice review page (SRS) does not load (HTTP 500)
- Severity: blocks a student
- Apps and route: IM3 `/teacher/dashboard/srs`
- File:line: apps/integrated-math-3/app/teacher/dashboard/srs/page.tsx:101; page.tsx:132; components/teacher/srs/WeakObjectivesPanel.tsx:135
- Trace: teacher with one class -> `/teacher/dashboard/srs` -> server component passes `onChange` -> "Event handlers cannot be passed to Client Component props" -> HTTP 500. A dev server showed this. The same React rule applies in a build; the error text there is hidden.
- What the user sees now: "This page couldn't load. A server error occurred." This is the only page with a "Struggling Students" list. The cause is an `onChange` handler on the class `<select>` in a server component. No page links to the route. After the page loads: student cards do not open the student, objective rows show a pointer cursor but do nothing, and the title uses "SRS".
- Exact change: move the select to a client component (`app/teacher/lessons/ClassSelector.tsx` is the model). Then link the page from the dashboard as "Practice review". Link each struggling student to the student page. Remove the pointer cursor, or open the students for that objective. Replace "SRS" with "Practice".
- How to check: in a build, the page returns 200 for a teacher with a class. From the dashboard, a teacher opens a struggling student in two clicks.
- Size: M
- Evidence: screenshot integrated-math-3/teacher-srs--teacher--laptop.png, integrated-math-3/teacher-srs--teacher--phone.png

### HST-1: No teacher or admin can reset a password
- Severity: blocks a student
- Apps and route: IM1, IM2, IM3, PC. All teacher and admin pages. IM3 `/auth/forgot-password`.
- File:line: apps/integrated-math-3/app/auth/forgot-password/page.tsx:14
- Trace: student forgets password -> IM3 page says "ask your teacher" -> `app/teacher/*` and `app/admin/*` contain no reset action.
- What the user sees now: IM3 tells the student to ask a teacher or administrator. No teacher or admin page has a reset control. IM1, IM2 and PC also have no reset control.
- Exact change: add "Reset password" on the student page. Show a temporary password one time. Use the project auth adapter. Bus Math has a reset route that can be the model.
- How to check: a teacher resets a test student, and the student signs in.
- Size: L
- Evidence: code

### HST-2: IM3 has no page to create a class, create a student account, or enroll a student
- Severity: blocks a student
- Apps and route: IM3 `/teacher/lessons`, `/teacher/students`, `/teacher/dashboard/srs`
- File:line: apps/integrated-math-3/app/teacher/lessons/page.tsx:69
- Trace: new teacher -> Lessons -> "Create a class" -> no control in `app/teacher`.
- What the user sees now: "Create a class to start assigning lessons." No create control exists. There is no registration page. `createStudentAccount` in `convex/auth.ts` has no caller in the UI. Only seed code inserts classes.
- Exact change: add a Classes page with "Create class", "Add students" and "Create account".
- How to check: a new teacher creates a class, adds one student and assigns one lesson in the UI.
- Size: L
- Evidence: screenshot integrated-math-3/teacher-students--teacher--laptop.png, integrated-math-3/teacher-lessons--teacher--laptop.png

### HST-3: IM3 lesson assignment page has no link to it
- Severity: blocks a student
- Apps and route: IM3 `/teacher/lessons`
- File:line: apps/integrated-math-3/app/teacher/dashboard/page.tsx:101
- Trace: sign in -> dashboard -> no `href="/teacher/lessons"` outside `TeacherNavigation`, which only `lessons/page.tsx:56` renders.
- What the user sees now: the dashboard links to Gradebook, Scores, Tests, Common Core, Roster and Units. It has no link to Lessons. Header and footer have no link. The only navigation with "Lessons" is on the Lessons page itself.
- Exact change: put one shared teacher navigation in `app/teacher/layout.tsx` (Dashboard, Students, Gradebook, Scores by standard, Lessons, Practice review, Tests). Highlight the current page. See HST-9 for the dead Settings item.
- How to check: each IM3 teacher page reaches each other teacher page in one click.
- Size: M
- Evidence: screenshot integrated-math-3/teacher-dashboard--teacher--laptop.png, integrated-math-3/teacher-lessons--teacher--laptop.png

## Confuses (88)

### HSH-5: The Pre-Calculus dashboard is one very long page with no clear next step
- Also reported as: HSL-7, HSP-23
- Severity: confuses
- Apps and route: PC `/student/dashboard`
- File:line: `apps/pre-calculus/app/student/dashboard/page.tsx:195-600`, hero at `:300-328`
- Trace: sign in → dashboard → about 18 skills, each with an example and two practice blocks, appear in code order. No control selects "what to do now".
- What the user sees now: The page is 61,171 px high on a phone (about 72 screens) and 45,311 px on a laptop. A short "Your course" list comes first. Then a second title "Student Dashboard" with a book emoji and "Topic 1.1 through Topic 1.6" text. Then dozens of worked examples and practice forms, with "Mastery state: not started" and "Readiness: Practice only" above blocks. The hero has only "View Curriculum" and "Back to Home".
- Exact change: show one "Next" card (due review, else assigned lesson, else first unfinished topic) with one button. Show the lists for assigned, due and review. Move each practice block to its topic lesson page. Delete the hero.
- How to check: the dashboard fits about two screens. It has one primary button. Every due-review and example link still opens its activity.
- Size: L
- Evidence: screenshot shots/pre-calculus/student-dashboard--default--phone.png, shots/pre-calculus/student-dashboard--default--laptop.png

### HSL-21: IM1 and IM2 lesson math shows as raw LaTeX or bare brackets
- Severity: confuses
- Apps and route: IM1 `/curriculum/[slug]`; IM2 `/student/lessons/[slug]`
- File:line: IM1: apps/integrated-math-1/convex/seed/seed_module_{1,2,4,5,7,8,11,12}_lessons.ts (about 750 math blocks written as `\n[\n ... \n]`, for example seed_module_1_lessons.ts:76); seed_module_9_lessons.ts:77, :84, :113, :292 (LaTeX lines with no delimiter, 34 lines). IM2: apps/integrated-math-2/curriculum/lessons.json (27 bare bracket blocks, for example line 2202). Parser: packages/lesson-renderer/src/lib/parse-math-segments.ts accepts `$`, `$$` and `\[ \]` only.
- What the user sees now: Students read `[ 2 + 12 \div 4 ]` and `\text{value} \rightarrow \text{dot count}`. IM3 and PC sources do not have these two patterns.
- Exact change: Fix the content: replace each bare `[` `]` pair with `$$`, and add `$$` around the module 9 lines. Seed again. Do not teach the parser to read bare brackets.
- How to check: No IM1 or IM2 lesson page shows `\div`, `\frac`, `\text` or a line with only `[`. A test over the seed sources finds none.
- Size: M
- Evidence: screenshot integrated-math-1/curriculum-module-9-lesson-2--default--laptop.png and the screenshot index (module 1); IM2: code (published database content can differ from the file)

### HSP-2: IM3 guided fill-in-the-blank shows the correct answer at the first keystroke
- Severity: confuses
- Apps and route: IM3 `/student/practice` (guided profit cards), `/student/lesson/[slug]` guided phases that use `fill-in-the-blank`
- File:line: packages/activity-components/src/components/blanks/FillInTheBlank.tsx:154-163,469-490; apps/integrated-math-3/components/activities/blanks/FillInTheBlankActivity.tsx:37-50; apps/integrated-math-3/convex/seed/seed_lesson_1_1.ts:3395-3420
- What the user sees now: Trace: guided card -> `ActivityRenderer` (mode guided) -> `FillInTheBlankActivity` -> `FillInTheBlank` without `guidedSupport` -> each keystroke sets `feedbackShown`. A partial or wrong entry immediately shows 'Correct answer: <value>'. The IM3 props have no hints. The wrapper also drops the promise of `onSubmit`, so the component cannot show a save failure. No lesson phase in the local data uses this component in guided mode. The path is the practice queue card. The local test data had no such item, so no screenshot shows it.
- Exact change: In guided mode always show a 'Check' button. Show no verdict before the student selects it. After a wrong check show 'Not correct. Try again.' and a 'Show answer' button after 2 attempts. Return the `onSubmit` promise from the wrapper.
- How to check: Type one character in a guided blank. No verdict and no answer appear. Select 'Check' to get the verdict.
- Size: M
- Evidence: code

### HSP-4: IM3 graphing explorer: practice-queue graph cards can accept any points
- Severity: confuses
- Apps and route: IM3 `/student/practice` guided `graphing-explorer` cards. Lesson phases in the local data use this component only in explore (86) and worked-example (14) sections.
- File:line: packages/activity-components/src/components/graphing/GraphingExplorer.tsx:50,177-184,187-189; packages/activity-components/src/components/graphing/HintPanel.tsx:47-51,95-115
- What the user sees now: For variants other than the deferred table-and-graph variant, the curve is on the graph before the student plots. With no `points` in the props, the point check returns true for any placed point, and the intercept check accepts any intercept. 'Show Vertex' prints the exact vertex. In the local data 3 of 77 graph activities have `points`. Lesson guided and independent graph tasks use `Lesson11PracticeActivity`, which hides the curve until grading and grades correctly. The local test data had no such item, so no screenshot shows it. Confirm which graph cards the queue serves.
- Exact change: In guided and practice mode hide the curve until submission. Compute expected points and intercepts from the equation and grade against them (keep client and server rules equal). Replace 'Show Vertex' with a two-step hint: first the formula x = -b/(2a), then the substitution.
- How to check: Submit one wrong point. The result is 'not correct'. The curve is not visible before submission.
- Size: M
- Evidence: code

### HSP-5: IM3 intercept task: no graph, mouse only, and a disabled button that shows the answer
- Severity: confuses
- Apps and route: IM3 graphing-explorer activities that render `InterceptIdentification`
- File:line: packages/activity-components/src/components/graphing/InterceptIdentification.tsx:25-26,190-192,243-247
- What the user sees now: The student clicks an empty 600x400 drawing with fixed limits -10..10. There is no keyboard method. 'No Real Solutions' is disabled exactly when real roots exist, so the button state tells the answer. On a 390 px screen the drawing is scaled, so verify the click position. No screenshot shows this task.
- Exact change: Always enable 'No Real Solutions' and grade it. Add two number inputs ('x-intercept') with an 'Add' button as a keyboard method. Show axis numbers. Convert the click position with the SVG screen transform.
- How to check: Complete the task by keyboard only, and on a 390 px screen. The button is enabled for every equation.
- Size: S
- Evidence: code

### HSH-12: The header links disappear on phones
- Also reported as: HSL-9
- Severity: confuses
- Apps and route: IM1, IM2, IM3, PC, all pages below 768 px
- File:line: `packages/app-shell/src/layout/HeaderSimple.tsx:79`
- What the user sees now: the nav has `hidden md:flex` and no menu button. Only the brand and the avatar stay.
- Exact change: add a menu button that opens the same links. Include "Dashboard" in the menu.
- How to check: at 360 px, all header links are reachable.
- Size: S
- Evidence: screenshot shots/integrated-math-1/student-dashboard--default--phone.png, shots/integrated-math-2/student-dashboard--default--phone.png, shots/integrated-math-3/student-dashboard--default--phone.png, shots/pre-calculus/student-dashboard--default--phone.png

### HSH-6: Daily Practice feedback disappears after 2 seconds with no answer or reason
- Also reported as: HSP-3, HSH-29
- Severity: confuses
- Apps and route: IM3 `/student/practice`
- File:line: `apps/integrated-math-3/components/student/SubmissionFeedback.tsx:26`; `PracticeSessionProvider.tsx:60`
- What the user sees now: the question is replaced by "Not quite. Keep practicing!". The next card appears after 2 s. The student cannot see the question, their answer or the correct answer.
- Exact change: keep the question and the answer on screen. Show the correct answer and a short explanation where the server has them. Add a "Next question" button. Remove the timer. Use "Not correct." as the wrong-answer text. Keep one position indicator, for example "Question 1 of 5" (`PracticeSessionProvider.tsx:384,389,431`; `CardProgressBar.tsx:35-40`). After a failed save, show "Your answer is not saved. Select Retry."
- How to check: submit a wrong answer and wait 10 s. The feedback stays until the student selects Next.
- Size: M
- Evidence: code

### HSP-36: IM3 lesson practice: verdicts are small plain words and the next step is weak
- Severity: confuses
- Apps and route: IM3 `/student/lesson/[slug]` guided and independent phases (`lesson-1-1-practice`: 578 of these sections in the local data; the most used IM3 practice component)
- File:line: `apps/integrated-math-3/components/activities/lesson-1-1/Lesson11PracticeActivity.tsx:693-697`
- What the user sees now: "Correct" and "Incorrect" are black body text under each field, with no icon or color. "Score 0 of 3" is below a pale "Submit responses" button that stays on screen. The phase also shows "Completed" after 0 of 3. The retry works ("Correct my answers") and hints are available per field.
- Exact change: Add an icon and color to each verdict, and keep the word. After grading, show the score at the top of the panel and replace "Submit responses" with "Correct my answers".
- How to check: A wrong field is visible at a glance, also without color. Only one action button shows.
- Size: S
- Evidence: screenshot integrated-math-3/component-average-rate--after-wrong--laptop.png

### HSH-7: The IM3 dashboard hides the next lesson below other blocks
- Also reported as: HSL-11
- Severity: confuses
- Apps and route: IM3 `/student/dashboard`
- File:line: `apps/integrated-math-3/app/student/dashboard/page.tsx:80-175`
- What the user sees now: four numbers (Modules, Lessons, Completed, Progress), Daily Practice, Recommended skills, a Study Hub card, and only then "Continue".
- On screen: on a phone, "Continue" starts below the first screen. A new student also reads "0 DAY STREAK", "Start your streak today" and an empty "Recommended next skills" box.
- Exact change: put "Continue" first with the lesson number and name. Then Daily Practice. Remove "Modules" and "Lessons" counts. Show "X of 52 lessons complete". Make Study Hub a short link. Remove the emoji. Hide the day streak when it is 0. Show the lesson number in each row and "Done" for each completed lesson. Under a locked row, write "Finish lesson 2.2 first." with the correct number. Collapse completed and future modules.
- How to check: on a phone, the Continue button is visible without scrolling.
- Size: S
- Evidence: screenshot shots/integrated-math-3/student-dashboard--default--phone.png, shots/integrated-math-3/student-dashboard--default--laptop.png

### HSH-35: The header "Sign in" button is invisible in IM2 and IM3
- Also reported as: HSL-23
- Severity: confuses
- Apps and route: IM2, IM3, all signed-out pages
- File:line: `packages/app-shell/src/layout/HeaderSimple.tsx:49`; `apps/integrated-math-2/components/header-simple.tsx:19`; `apps/integrated-math-3/components/header-simple.tsx:26`; `packages/app-shell/src/components/UserMenu.tsx:42`
- What the user sees now: the button is an empty box. Its text is dark on the dark header. IM1 and PC show the text. The IM2 and IM3 header classes set no text colour.
- Exact change: add `text-white` to the shared header. Add `text-popover-foreground` to the user menu panel, so the menu text stays dark on its light panel. Then check the open menu in IM1.
- How to check: Signed out, "Sign in" is readable in the header of each app. The open menu is readable.
- Size: S
- Evidence: screenshot shots/integrated-math-3/home--signedout--laptop.png, shots/integrated-math-2/auth-login--signedout--phone.png, shots/integrated-math-3/curriculum--signedout--phone.png

### HSH-3: Speed Round shows a negative time when the student answers all questions
- Severity: confuses
- Apps and route: IM3 `/student/study/speed-round`
- File:line: `apps/integrated-math-3/components/student/SpeedRoundGame.tsx:174-175`, `:86`
- Trace: answer the last question before 90 s → `currentIndex >= questions.length` renders the end screen → `isComplete` stays false and `endTime` stays 0.
- What the user sees now: "Time's Up!" with "in -17…s", a large negative number. The timer continues. The result is not final until the timer ends.
- Exact change: set `isComplete` and `endTime` when the last question is answered. Use the title "All questions answered".
- How to check: select a module, answer every question fast. The time is positive and the title is correct.
- Size: S
- Evidence: code

### HSP-33: IM3 guided graph submit returned HTTP 500 once (seen once, not reproduced)
- Severity: confuses
- Apps and route: IM3 `/student/lesson/module-1-lesson-1?phase=5` (`lesson-1-1-practice`). Route `/api/activities/submit` and `Lesson11PracticeActivity` exist only in IM3. IM1, IM2 and Pre-Calculus use other submit routes, so this path does not reach them.
- File:line: `apps/integrated-math-3/app/api/activities/submit/route.ts:117-118` (turns any unknown error into a 500); `apps/integrated-math-3/convex/activities.ts:2363` (`legacySubmitActivityHandler`, the mutation that the route calls)
- What the user sees now: The page showed "We could not save your responses. Try again." one time, on a development server with local data. It did not occur again. A wrong answer returned 200 with score 1 of 7 on every try. A correct answer saved 7 of 7. The cause is not known. The log of the failed run was overwritten.
- Exact change: No code change. Check the production logs for "Error submitting activity". If the fault occurs again, save the server logs before a restart.
- How to check: Search the production Worker log and Convex log for "Error submitting activity".
- Size: S
- Evidence: screenshot integrated-math-3/component-guided-graph--after-wrong--laptop.png

### HSP-37: Graph axes have fraction tick labels that overlap on a phone
- Severity: confuses
- Apps and route: IM3 lesson graph tasks and worked-example graphs (`GraphingCanvas`; check other apps that use it)
- File:line: `packages/activity-components/src/components/graphing/GraphingCanvas.tsx:23-33,277-278` (`step = span / 20` when `unitGrid` is off); `apps/integrated-math-3/components/activities/lesson-1-1/Lesson11PracticeActivity.tsx:1098`
- What the user sees now: Ticks read -1, -0.2, 0.6, 1.4, 2.2 and 6, 4.7, 3.4, 2.1. At 390 px "-0.5" and "0.6" print on top of each other. The student must plot integer points between these lines.
- Exact change: Always use integer (or 1-2-5) tick steps that include 0. Show fewer labels on narrow screens. Do not draw two labels at the origin.
- How to check: At 390 px all labels are integers and none overlap. Grid lines go through each expected point.
- Size: S
- Evidence: screenshot integrated-math-3/component-practice-graph--before--phone.png

### HSP-40: IM1 checkpoint shows two questions with one answer box and no verdict
- Severity: confuses
- Apps and route: IM1 `/curriculum/module-1-lesson-1` (`LessonPractice`)
- File:line: `apps/integrated-math-1/components/student/LessonPractice.tsx:138-148,160-180`
- What the user sees now: The main question stays at the top. A "Check one step" question appears under it, then one "Your answer" box and "Check answer". The box answers the second question, but the screen does not say so. After a wrong answer only a hint sentence shows, with no "Not correct".
- Exact change: During a step, hide or collapse the main question. Label the box "Answer for this step". Start each result with "Correct." or "Not correct.".
- How to check: At each stage one question is open and each check gives a verdict.
- Size: S
- Evidence: screenshot integrated-math-1/component-lesson-practice--after-wrong--phone.png

### HSL-22: IM3 lesson quiz shows `$...$` as text
- Also reported as: HSP-35
- Severity: confuses
- Apps and route: IM3 `/student/lesson/[lessonSlug]`, "Think About It" comprehension quiz (shared component; the practice component review can report the same fault)
- File:line: packages/activity-components/src/components/quiz/ComprehensionQuiz.tsx:367 (`{question.prompt}`) and the option labels near :385
- What the user sees now: The questions read "If $a > 1$ in $f(x) = ax^2$, the parabola becomes:". The lesson text above renders math correctly.
- Exact change: Render prompt and option text with the shared math renderer of `@math-platform/lesson-renderer`. Also render the explanations with the math renderer (`ComprehensionQuiz.tsx:433,497,535`).
- How to check: Open module 1 lesson 1, "Think About It". No `$` sign shows.
- Size: S
- Evidence: screenshot integrated-math-3/lesson-m1-l1-phase23--student--laptop.png

### HSL-29: Table headings change variable names to capital letters
- Also reported as: HSP-38
- Severity: confuses
- Apps and route: IM1, IM2, IM3, PC: each lesson table from the shared renderer
- File:line: packages/lesson-renderer/src/textbook/MarkdownRenderer.tsx:72 (`uppercase` on `th`)
- What the user sees now: The heading "t (seconds)" shows as "T (SECONDS)". In math, `t` and `T`, or `f` and `F`, have different meanings. The PC table also scrolls sideways on a phone with no hint.
- Exact change: Remove `uppercase` and `tracking-wider` from `th`.
- How to check: A table with the heading `t` shows `t`.
- Size: S
- Evidence: screenshot pre-calculus/student-lesson-1-1--default--laptop.png, pre-calculus/student-lesson-1-1--default--phone.png

### HSL-26: IM3 completed phase has no "Next" button
- Severity: confuses
- Apps and route: IM3 `/student/lesson/[lessonSlug]`
- File:line: apps/integrated-math-3/components/lesson/LessonRenderer.tsx (no next control); PhaseCompleteButton.tsx:120-139
- What the user sees now: When a student reads a completed phase again, the bottom of the page has only a disabled "Completed" button. On a phone the student must scroll up to the number circles.
- Exact change: Under the content of each completed phase show "Next" and "Previous".
- How to check: Open a completed phase and go to the next one from the bottom of the page.
- Size: S
- Evidence: screenshot integrated-math-3/lesson-m1-l1-phase01--student--phone.png

### HSH-39: The IM3 practice test does not show which answer the student selected
- Also reported as: HSP-31
- Severity: confuses
- Apps and route: IM3 `/student/study/practice-tests/[moduleNumber]`
- File:line: `apps/integrated-math-3/components/student/PracticeTestEngine.tsx:253-272`
- What the user sees now: after an answer, all four choices are pale and disabled. Only the correct one has a green border. The selected wrong answer has no mark.
- Exact change: mark the selected choice with "Your answer" and a red border when it is wrong. Add "Correct answer" to the green one. Keep the choice text at full contrast. Add "Review missed questions" and "Back to Study Hub" to the closing screen.
- How to check: Select a wrong answer. Both the selected and the correct choice have a text mark.
- Size: S
- Evidence: screenshot shots/integrated-math-3/study-practice-test--after-answer-1--phone.png

### HSL-3: IM3 lesson shows about 20 phases with repeated names and no example numbers
- Severity: confuses
- Apps and route: IM3 `/student/lesson/[lessonSlug]`
- File:line: apps/integrated-math-3/app/student/lesson/[lessonSlug]/page.tsx:~60 (`title: getPhaseDisplayInfo(p.phaseType).label`); convex/seed/seed_lesson_1_2_practice.ts:103
- What the user sees now: Each textbook example becomes three phases. The stepper and the sidebar show "Example, Guided Practice, Practice, Example, Guided Practice, Practice ...". A typical lesson has about 21 phases (maximum about 40). The page discards the stored titles ("Worked Example 3", "Learn: Graphing Power Functions"). On screen, module 1 lesson 1 has 24 entries. The horizontal number row is cut at the right edge on phone and laptop. On phones it shows numbers only. On laptop it repeats the sidebar.
- Exact change: Return `phase.title` from `getLessonProgress` and show it. Group the three phases of one example under "Example 3" with "See / Try together / Try alone". Show "Phase 5 of 21". Keep one phase navigation (sidebar on desktop, one compact list on phones) and remove the second one.
- How to check: A student can name the example number of each sidebar entry.
- Size: M
- Evidence: screenshot integrated-math-3/lesson-m1-l1-phase13--student--laptop.png, integrated-math-3/lesson-m1-l1-phase05--student--phone.png

### HSL-4: "Mark Complete" is disabled with no reason
- Severity: confuses
- Apps and route: IM3 lesson
- File:line: components/lesson/PhaseCompleteButton.tsx (`isCompletionDisabled`), LessonRenderer.tsx (`isPhaseGated`)
- What the user sees now: The button is grey until the activity is saved. No text tells the student what to do. Server errors show as "Phase completion failed" or "Phase completion conflict".
- Exact change: Under the disabled button write "Submit the activity above to finish this step." Replace the two server messages with "Your progress was not saved. Try again." and "This step changed. Reload the page."
- How to check: Open a practice phase without a submission. The reason is visible.
- Size: S
- Evidence: code

### HSL-15: Optional extras come before the lesson content
- Also reported as: HSP-39
- Severity: confuses
- Apps and route: IM3, IM2, PC lesson pages
- File:line: LessonRenderer.tsx (`LessonChecks` above `LessonStepper`); apps/integrated-math-2/app/student/lessons/[slug]/page.tsx:~50; apps/integrated-math-2/components/lesson/LearningSession.tsx:~234; apps/pre-calculus/app/student/lessons/[topic]/page.tsx:~150-200
- What the user sees now: Before the first lesson sentence the student sees "Optional practice" (on each IM3 phase). IM2 adds a PDF link and "Common Core lesson codes". PC adds "Independent skill checks" and a paragraph about mastery credit. On screen, IM3 and PC phones show only optional items on the first screen or most of it. PC lesson 1.1 has three optional blocks and six skill-check links before the lesson.
- Exact change: Put optional practice and skill checks after the lesson work (IM1 does this). Put IM2 standards in a closed `<details>` at the bottom.
- How to check: The first screen of a lesson shows the lesson task.
- Size: M
- Evidence: screenshot pre-calculus/student-lesson-1-1--default--phone.png, integrated-math-3/lesson-m1-l1-phase01--student--phone.png, integrated-math-2/student-lessons-module-1-lesson-1--default--phone.png

### HSP-14: Practice controls have no visible style in several components
- Severity: confuses
- Apps and route: IM2 `/student/practice` (triangle ordering), IM3 lesson quadratic formula result, Pre-Calculus dashboard pilots
- File:line: apps/integrated-math-2/components/student/TriangleOrderingPractice.tsx:110-180; packages/activity-components/src/components/table and packages/activity-components/src/components/graph-choice (buttons with no className, for example RealZerosAndMultiplicitiesActivity.tsx:189-260); apps/integrated-math-3/components/lesson/PhaseRenderer.tsx:320-345
- What the user sees now: 'Check answer', 'Submit' and 'Continue' have no classes. With the Tailwind reset they look like plain text, and inputs or selects can have no visible border. A student can miss the action. Screenshot: the Pre-Calculus guided panel shows "Submit answer" as plain text. The IM2 practice showed "not available", so its controls rest on code.
- Exact change: Use the app button and input classes (`btn-primary`, `btn-secondary`, `input-field` or the UI Button) on every control. Minimum height 44 px.
- How to check: Look at each component at 390 px. Each button and input has a visible border or fill.
- Size: M
- Evidence: screenshot pre-calculus/student-dashboard--default--laptop.png

### HSH-37: IM3 student pages touch the screen edges on a phone
- Also reported as: HSL-25
- Severity: confuses
- Apps and route: IM3 `/student/dashboard`, `/student/study`, `/flashcards`, `/matching`, `/speed-round`, `/student/knowledge-state`, `/settings` (IM1, IM2 and PC pages in the pictures have side space)
- File:line: `apps/integrated-math-3/app/student/dashboard/page.tsx:65`; `student/study/page.tsx:14`; `student/study/flashcards/FlashcardsPageClient.tsx:86`; `matching/MatchingPageClient.tsx:109`; `speed-round/SpeedRoundPageClient.tsx:109`; `student/knowledge-state/page.tsx:64`; `settings/page.tsx:16`
- What the user sees now: titles, text and cards start at pixel 0. Card borders are cut off at both sides.
- Exact change: add `px-4` to each page wrapper, or once in a shared student layout.
- How to check: At 390 px each page has 16 px of side space.
- Size: M
- Evidence: screenshot shots/integrated-math-3/student-dashboard--default--phone.png, shots/integrated-math-3/study-hub--default--phone.png, shots/integrated-math-3/student-knowledge-state--default--phone.png, shots/integrated-math-3/settings--default--phone.png

### HSH-36: The IM1 and IM2 home pages scroll sideways on a phone
- Also reported as: HSL-31
- Severity: confuses
- Apps and route: IM1, IM2 `/` (IM3 and PC home pages do not have this fault)
- File:line: `apps/integrated-math-1/app/page.tsx:217-219`, `:231-232`; `apps/integrated-math-2/app/page.tsx:194`, `:208-209`
- What the user sees now: the page is 489 px (IM1) and 462 px (IM2) wide on a 390 px phone. The unit rows are wider than the header, the cards and the footer. The cause: each grid column has no `min-w-0`, so a long `truncate` title sets the column width.
- Exact change: add `min-w-0` to the group `div` (the direct child of the grid). Replace `truncate` with wrapped text so that the title is complete.
- How to check: At 390 px and 360 px the page does not scroll sideways, and each unit title is complete.
- Size: S
- Evidence: screenshot shots/integrated-math-1/home--default--phone.png, shots/integrated-math-2/home--default--phone.png

### HSL-5: Lesson and course text speaks to teachers or authors, not to the student
- Severity: confuses
- Apps and route: IM2 `/student/lessons/[slug]`; IM3 dashboard "Continue" card; IM1 lesson notes (2 places)
- File:line: apps/integrated-math-2/curriculum/lessons.json (46 "Explore" phases start "Students ..."; "Mixed Exercises" of module-1-lesson-1 and others describes the worksheet: "Problems include ...", "Practice involves ..."); apps/integrated-math-3/convex/seed/seed_lesson_1_2_practice.ts:389 and similar `description: "Students ..."`; apps/integrated-math-1/convex/seed/seed_module_8_lessons.ts:113, seed_module_6_lessons.ts:561
- What the user sees now: "Students explore why this point of concurrency always exists." IM2 independent practice lists kinds of problems ("Writing two-column proofs ...") and does not give the problems. About 41 of 96 IM2 independent phases match this wording. The screens show this in the IM3 dashboard card, the IM1 "Explore" notes and the IM2 "Mixed Exercises" list. IM3 module 6 lesson 1 also says "to complete the explore".
- Exact change: Write all lesson text in the second person ("Explore why ..."). Replace each worksheet summary with the problems, or with one line: "Do problems N to M in the worksheet" plus the link. Rewrite lesson descriptions as "Graph and analyze power functions and polynomial functions."
- How to check: `grep -n "Students \|Problems include\|Practice involves"` on these sources finds no student-visible text.
- Size: L
- Evidence: screenshot integrated-math-2/lesson-m1-l1-step09--student--phone.png, integrated-math-1/curriculum-module-9-lesson-2--default--phone.png

### HSL-6: Pre-calculus lessons show source notes and standard codes
- Severity: confuses
- Apps and route: PC `/student/lessons/[topic]`
- File:line: apps/pre-calculus/curriculum/modules/*/lesson-*/lesson.md and convex/seed/seed_lesson_*.ts (15 seed files contain "Essential knowledge" or "EK" codes; topic 1.1 has "Authored ..." labels)
- What the user sees now: "**Authored extension:**", "Authored practice", "... are not recovered <source author> examples", "This preview does not supply Topic 1.1 mastery evidence", "**EK 1.14.A.3.**", "**Objective 1.8.A.**".
- Exact change: Delete the author labels and the source notes. Remove the codes and keep the sentence after each code. Keep the source record in the repository file, outside `### Section: text`.
- How to check: No student page contains "Authored", "recovered", "mastery evidence", "EK " or "Essential knowledge <number>". Update `writtenPrompt` matching and tests with the new text.
- Size: M
- Evidence: screenshot pre-calculus/student-lesson-1-1--default--laptop.png ("Authored extension"); other labels and codes: code

### HSH-21: Pre-Calculus headings and paragraphs have no style
- Also reported as: HSL-24, HST-35
- Severity: confuses
- Apps and route: PC `/student/lessons`, `/student/lessons/[topic]`, `/settings`, `/preface`, `/student/dashboard`, `/teacher/dashboard`, `/teacher/gradebook`
- File:line: `apps/pre-calculus/app/globals.css:43-66`; `apps/pre-calculus/app/student/lessons/page.tsx:118`; `apps/pre-calculus/app/preface/page.tsx:5-16`; `apps/pre-calculus/app/teacher/dashboard/page.tsx:13`; `apps/pre-calculus/components/course/TeacherCourse.tsx:528`
- What the user sees now: `h1` and `h2` have no size class and Tailwind resets sizes. Titles look like body text, so sections do not separate.
- Exact change: add base sizes for `h1` to `h3` in `globals.css`, or use the classes of the curriculum page.
- How to check: each page has a visible title and section headings.
- Size: S
- Evidence: screenshot shots/pre-calculus/settings--default--phone.png, shots/pre-calculus/student-lessons--default--phone.png, shots/pre-calculus/student-lessons-history--default--phone.png

### HSP-9: IM3 quizzes: correct option position is predictable and feedback has no explanation
- Severity: confuses
- Apps and route: IM3 `/student/lesson/[slug]`, `/student/practice` (`comprehension-quiz`, 118 seed activities)
- File:line: packages/activity-components/src/components/quiz/ComprehensionQuiz.tsx:15,307-345; apps/integrated-math-3/convex/seed/seed_lesson_*.ts (`correctIndex`)
- What the user sees now: In the seed data `correctIndex` is 0 in 102 questions, 1 in 84, 2 in 15 and 3 in 1. Options are not shuffled. In practice mode the result is only 'n of m correct'. The `explanation` field is never shown. The local data has 102 discourse quiz sections, so the missing explanation affects the "Think About It" phases.
- Exact change: Shuffle options with a stable seed per student and activity. Keep grading by option value. After submit mark each question as correct or not correct and show its `explanation`. Add 'Try again' for practice.
- How to check: Across many quizzes the correct position is about even. After submit each question shows a mark and an explanation.
- Size: M
- Evidence: screenshot integrated-math-3/lesson-m1-l1-phase23--student--laptop.png (form only; no result state was captured)

### HSP-10: IM3 quizzes in worked-example phases show every answer and cannot be answered
- Severity: confuses
- Apps and route: IM3 `/student/lesson/[slug]` worked-example phases (63 seed quiz activities are in these phases)
- File:line: apps/integrated-math-3/components/lesson/PhaseRenderer.tsx:364-372 (`phaseType === 'worked_example'` sets mode 'teaching'); packages/activity-components/src/components/quiz/ComprehensionQuiz.tsx:207-214
- What the user sees now: The heading is 'Comprehension Quiz', all inputs are disabled, and the correct answers are marked. It looks like a broken quiz.
- Exact change: In teaching mode use the heading 'Worked example' and show question plus answer as text, without disabled inputs. Or hide the answer behind a 'Show answer' button.
- How to check: Open a worked-example phase with a quiz. No disabled form appears under a 'Quiz' title.
- Size: S
- Evidence: code

### HSP-7: IM3 step-by-step examples show prose as run-together math, all at once
- Severity: confuses
- Apps and route: IM3 `/student/lesson/[slug]` (`step-by-step-solver`; 206 worked-example sections in the local data)
- File:line: packages/activity-components/src/components/algebraic/StepByStepper.tsx:40-59,83-98; apps/integrated-math-3/convex/seed/seed_lesson_1_2.ts (steps such as 'Vertex at (0, 0)')
- What the user sees now: Seed steps with words ('Vertex at (0, 0)', 'Solutions confirmed: x = -1, 3') go to `InlineMath`. The words lose their spaces and appear in italic math type. `SimpleStepReveal` shows all steps at once (StepByStepper.tsx:40-59), so the student cannot try the next step first. No screenshot shows lesson 1.2.
- Exact change: Wrap words in `\text{}` in the seed data, or render a step as plain text when it contains words. Add a 'Show next step' button. Add a test over all seed steps.
- How to check: Open lesson 1.2. Each step has readable word spaces.
- Size: M
- Evidence: code

### HSP-6: Math input preview shows typed text as LaTeX
- Severity: confuses
- Apps and route: IM1 `/student/practice`; IM3 `/student/practice` fill-in-the-blank, quiz short answer and step-by-step practice. IM3 lesson phases in the screenshots use plain inputs.
- File:line: packages/activity-components/src/components/algebraic/MathInputField.tsx:61,79-85
- What the user sees now: The preview renders the raw text with KaTeX. A student who types `sqrt(2)` sees the letters s q r t. There is no text about the accepted format. An empty 'Preview will appear here' box sits below every field. Two fields with the same label get the same `id`, so the label focuses the first one (for example two 'Your answer' fields in one quiz). No screenshot shows this field.
- Exact change: Convert common plain input (sqrt, ^, /, *) to TeX before rendering, and use `throwOnError={false}`. Show the preview only when the field has text. Add help text: 'Type powers as x^2 and roots as sqrt(2).' Generate the `id` with `useId`.
- How to check: Type `sqrt(2)` and `(x+1)/2`. Both render as math. Two quiz inputs have different ids.
- Size: S
- Evidence: code

### HSH-23: Pre-Calculus practice shows system words to the student
- Also reported as: HSP-22
- Severity: confuses
- Apps and route: PC `/student/dashboard`
- File:line: `apps/pre-calculus/app/student/dashboard/page.tsx:214-296`; `apps/pre-calculus/components/student/PrecalculusTopic12PointwisePracticePilot.tsx:228-241` (the other practice pilots use the same pattern)
- What the user sees now: "Mastery state: not started", "Readiness: …", "Server score: 1/1", "Evidence delivered.", "The saved evidence receipt is invalid.", "These results come from your last 100 submissions."
- Exact change: use "Not started / In progress / Mastered", "Score: 1 of 1", "Saved". For a fault, write "Your work is saved but not counted. Tell your teacher." Show no line for the normal state.
- How to check: search the student UI for "Server score", "evidence", "receipt", "Readiness".
- Size: M
- Evidence: screenshot shots/pre-calculus/student-dashboard--default--phone.png (state words); code for the score and receipt messages

### HSP-13: IM3 arrow keys change the lesson phase while focus is on buttons and widgets
- Severity: confuses
- Apps and route: IM3 `/student/lesson/[slug]`
- File:line: apps/integrated-math-3/components/lesson/LessonRenderer.tsx:380-405
- What the user sees now: A document key listener moves between phases on ArrowLeft and ArrowRight. It excludes some form controls. Buttons and custom widgets (word bank, step choices) are not excluded, so an arrow press can remove the current work from the screen.
- Exact change: Act on arrows only when the focus is on the phase stepper, or remove the global listener.
- How to check: Focus an activity button and press ArrowRight. The phase does not change.
- Size: S
- Evidence: code

### HSH-30: The IM3 lesson list has no topic names and shows numbers with no meaning
- Also reported as: HSL-27
- Severity: confuses
- Apps and route: IM3 `/student/dashboard`, `/curriculum`
- File:line: `apps/integrated-math-3/app/student/dashboard/page.tsx:156`, `:201-208`; `apps/integrated-math-3/convex/student.ts:937`; `apps/integrated-math-3/convex/public.ts:79-84`
- What the user sees now: Each unit header says "Unit 2 Unit 2". The curriculum cards say "Module 2" then "Unit 2". Each lesson shows a time such as "285 min" or "420 min" and a count such as "0/27" with no unit. "Assigned" shows on each lesson in the picture. "Module" and "Unit" name the same thing. A locked lesson gives no reason (code).
- Exact change: Use the module names that Practice Tests shows ("Quadratic Functions and Complex Numbers") on the dashboard and curriculum. Use one term, "Module". Remove the minutes. Write "0 of 27 steps". Show "Assigned" only when some lessons are not assigned. For a locked lesson, write "Finish the lesson before to open this one".
- How to check: Each module header has a topic name, and each number has a word.
- Size: M
- Evidence: screenshot shots/integrated-math-3/student-dashboard--default--laptop.png, shots/integrated-math-3/curriculum--default--phone.png (local test data: the times and "Assigned" can differ)

### HSL-8: Pre-calculus has no lesson progress, resume or next lesson
- Also reported as: HSH-22, HSP-32
- Severity: confuses
- Apps and route: PC `/student/lessons`, `/student/lessons/[topic]`
- File:line: app/student/lessons/page.tsx:~115-137; app/student/lessons/[topic]/page.tsx
- What the user sees now: A flat list of up to 58 links. No units, no status, no "Continue". A topic page shows all phases on one long page, with a "Your work and explanation" box under each phase, also under "Vocabulary" and "Learn". No previous or next topic link.
- Exact change: Group the list by unit. Show "Not started / Submitted / Reviewed" per topic and a "Continue" button. Show the response box only where the phase asks for work. Add "Previous topic / Next topic". Add previous and next links to each topic page. Do not show the response box under a reading-only phase (`apps/pre-calculus/app/student/lessons/[topic]/page.tsx:201`; `components/course/LessonWrittenResponse.tsx`).
- How to check: A student returns and finds the current topic with one click.
- Size: M
- Evidence: screenshot pre-calculus/student-lessons--default--phone.png, pre-calculus/student-lesson-1-1--default--phone.png

### HSH-15: The flashcard session has unclear buttons, too many dots and no next step
- Severity: confuses
- Apps and route: IM3 flashcards and SRS Review (shared component)
- File:line: `packages/study-hub-core/src/study/base-session.tsx:98`, `:141`, `:152`
- What the user sees now: four buttons "again / hard / good / easy" with no question. One dot for each card (76 for all modules). "Review Complete" has no button.
- Exact change: add "How well did you know it?" above the buttons, with "Did not know", "Hard", "Good", "Easy". Replace the dots with one progress bar. Add "Study again" and "Back to Study Hub" at the end.
- How to check: finish a session and continue without the browser Back button.
- Size: S
- Evidence: code

### HSH-17: Speed Round rules are not true and a wrong answer goes by too fast
- Severity: confuses
- Apps and route: IM3 `/student/study/speed-round`
- File:line: `speed-round/SpeedRoundPageClient.tsx:181`, `:189`; `SpeedRoundGame.tsx:86`, `:157-161`
- What the user sees now: "as many questions as possible" (the limit is 20). "streaks for bonus points" (there are no points). The correct definition shows for 0.8 s. The end screen has no button and no list of missed terms.
- Exact change: write "Answer up to 20 questions in 90 seconds. Three wrong answers end the round." End with the missed terms and their definitions, "Play again" and "Back to Study Hub". After a wrong answer, wait for a "Next" button.
- How to check: the rules match the game. Missed terms are listed.
- Size: S
- Evidence: code

### HSP-41: IM3 explore graph gives no task
- Severity: confuses
- Apps and route: IM3 `/student/lesson/module-1-lesson-1` phase 1 (graphing explorer with y = x^2)
- File:line: `packages/activity-components/src/components/graphing/GraphingExplorer.tsx:515` ("Parameter Controls"); `apps/integrated-math-3/components/activities/graphing/GraphingExplorerActivity.tsx:225` (this equation skips `LessonExplore`)
- What the user sees now: The phase shows "Explore", sliders a, b, c and a graph. No sentence says what to change or what to notice. The phase then shows "Completed".
- Exact change: Add one instruction and one question, for example "Move a. What changes in the shape?"
- How to check: The explore phase shows an instruction above the sliders.
- Size: S
- Evidence: screenshot integrated-math-3/lesson-m1-l1-phase01--student--phone.png

### HSP-19: IM3 rate-of-change calculator: a step without input, no graph, no feedback
- Severity: confuses
- Apps and route: IM3 lessons and practice (`rate-of-change-calculator`, 5 seed activities)
- File:line: packages/activity-components/src/components/roc/RateOfChangeCalculator.tsx:470-540,688
- What the user sees now: A graph source appears as a point list, not a graph. A guided step says 'Apply the rate of change formula'. Verify that the student has a clear input there. Practice ends with 'Submission recorded for grading.' and no verdict or retry. There is no back button. The screenshot run saw only "No practice is due now."
- Exact change: Draw the graph. Show the formula with the student's two differences and one labeled input. After submit show correct or not correct with the computed values.
- How to check: Each step has a labeled input. A verdict appears.
- Size: M
- Evidence: code

### HSP-20: IM3 quiz for lesson 1.6 gives only a total score
- Severity: confuses
- Apps and route: IM3 lesson 1.6 discourse phase
- File:line: apps/integrated-math-3/components/activities/quiz/Lesson16Quiz.tsx:125-150
- What the user sees now: The result is 'Score x of y'. The student cannot see which answer is wrong and cannot retry.
- Exact change: Mark each question, show one explanation, and add 'Try again'.
- How to check: Each question has a mark after submit.
- Size: S
- Evidence: code

### HSP-18: IM1 guided hints can state the full expression
- Severity: confuses
- Apps and route: IM1 `/student/practice`, `/curriculum/[slug]` (translation items)
- File:line: packages/math-content/src/knowledge-space/generators/im1-verbal-to-numerical-adapter.ts:96-131
- What the user sees now: Hints are `description + expression` of the first reasoning steps (all but the last, maximum 2). For a two-step expression a hint can show most or all of the target. Verify with generated items.
- Exact change: Hint 1 names the key word and its operation, with no expression. Hint 2 asks which part to group. Add a generator test: no hint contains an accepted answer.
- How to check: The test passes over many seeds.
- Size: S
- Evidence: code

### HSP-16: IM1 practice heading and blank labels are generic and repeated
- Severity: confuses
- Apps and route: IM1 `/student/practice`, `/curriculum/[slug]`
- File:line: packages/activity-components/src/components/blanks/FillInTheBlank.tsx:338,431,558,645,672,686
- What the user sees now: The heading is 'Fill in the Blank'. For one blank the field label is 'Blank 1 of 1 — fill in the blank in: <cut prompt>…', which repeats the prompt. The word-bank button says 'Submit All Answers'. IM1 practice mode gives no verdict inside the component.
- Exact change: For one blank use the label 'Your expression' (or a `label` prop) and the button 'Check answer'. Do not show a heading when the host page has one. Keep the long text only as `aria-label`.
- How to check: The prompt text appears once on screen.
- Size: S
- Evidence: code

### HSP-17: IM2 lesson practice: plain verdict, same hint label, no answer format, closed review
- Also reported as: HSP-25
- Severity: confuses
- Apps and route: IM2 `/student/lessons/[slug]`
- File:line: `apps/integrated-math-2/components/lesson/LearningSession.tsx:53,162-175`; `apps/integrated-math-2/lib/practice/question.ts:39`
- What the user sees now: The wrong-answer text is "Check your answer and try again." in plain body text, with no mark or color. A numeric question shows "Enter a decimal or a fraction.", but other text answers have no format help. The button stays "Show hint" after a hint shows. The first review item is in a closed `<details>`.
- Exact change: Start the verdict with "Not correct." or "Correct." and add an icon. Change the hint label to "Show next hint" and hide it when no hint remains. Add a format example under each text input. Open the review block when a review is due.
- How to check: A wrong answer looks different from a correct answer. Use a hint; the label changes. Each text input shows an example.
- Size: S
- Evidence: screenshot integrated-math-2/component-lesson-question-step10--after-wrong--phone.png

### HSP-15: IM2 triangle and bisector practice show internal mode names as headings; Enter does not submit
- Severity: confuses
- Apps and route: IM2 `/student/practice`
- File:line: apps/integrated-math-2/components/student/TriangleOrderingPractice.tsx:112-175; apps/integrated-math-2/components/student/PerpendicularBisectorPilot.tsx:254,315-343
- What the user sees now: The headings are 'worked example', 'guided practice', 'independent practice' in lower case, not the task name. The text input is not in a form, so Enter does nothing. The figure image has no maximum width (check 390 px). The worked example shows 'Answer:' before the steps. The dev data showed "This practice is not available.", so no screenshot shows the task.
- Exact change: Heading: task name plus 'Worked example', 'Guided practice' or 'On your own'. Wrap input and button in a form. Add `max-w-full h-auto` to images. Put the answer after the steps.
- How to check: Press Enter in the input: the answer is checked. No horizontal scroll at 390 px.
- Size: M
- Evidence: code

### HSP-21: IM3 saved attempt shows internal part keys
- Severity: confuses
- Apps and route: IM3 lesson quadratic-formula activity after submit
- File:line: apps/integrated-math-3/components/lesson/PhaseRenderer.tsx:320-345
- What the user sees now: The result lists lines such as 'x1: Correct (1 / 1 ...)' and 'discriminant: ...' from `part.partId`.
- Exact change: Map part ids to labels: 'Discriminant', 'First solution', 'Second solution'.
- How to check: No raw id is visible.
- Size: S
- Evidence: code

### HSL-16: IM2 lesson ends with no next step and links look like plain text
- Severity: confuses
- Apps and route: IM2 `/student/dashboard`, `/student/lessons/[slug]`
- File:line: components/lesson/LearningSession.tsx (end: "Lesson complete."); app/student/lessons/[slug]/page.tsx:39; app/student/dashboard/page.tsx:~75
- What the user sees now: After the last phase there is only the text "Lesson complete." "My lessons" and the lesson titles in the list have no link style. The worksheet PDF link and the "My lessons" link on the unavailable-lesson page also look like plain text. Before the lesson, nine lines repeat "Complete the previous phase first."
- Exact change: After completion show "Next lesson: ..." and "Back to My lessons". Underline the links. Show locked phases as a short list with a lock icon and one explanation.
- How to check: Finish a lesson and go to the next one with one click.
- Size: S
- Evidence: screenshot integrated-math-2/student-lessons-module-1-lesson-1--default--phone.png, integrated-math-2/student-lessons-module-1-lesson-1--empty--laptop.png (end of lesson: code)

### HSL-17: IM1 dashboard shows no progress and notes have no next lesson
- Severity: confuses
- Apps and route: IM1 `/student/dashboard`, `/curriculum/[slug]`
- File:line: apps/integrated-math-1/app/student/dashboard/page.tsx:~40-80; app/curriculum/[slug]/page.tsx
- What the user sees now: Assigned lessons have no "done" or "started" mark. There is no "Continue". The lesson page links back only to the module list, not to the dashboard, and has no next lesson.
- Exact change: Show the saved checkpoint state per assigned lesson. Add "Back to dashboard" and "Next lesson".
- How to check: A student sees which assigned lessons remain.
- Size: M
- Evidence: code (the pictures show a student with no class only)

### HSH-9: "Recommended next skills" links open the general Study Hub
- Also reported as: HSL-10
- Severity: confuses
- Apps and route: IM3 `/student/dashboard`
- File:line: `apps/integrated-math-3/components/student/RecommendedNextPanel.tsx:69`, `:59`, `:106`
- What the user sees now: each skill links to `/student/study?focus=…`. The Study Hub ignores `focus` and shows vocabulary games. The row also shows "45% difficulty" and "N active misconceptions", which a student cannot use.
- Exact change: link each skill to its lesson or practice activity. If none exists, show plain text with no link. Remove the difficulty percent and the misconception badge. Hide the panel when it is empty.
- How to check: each link opens content for that skill.
- Size: M
- Evidence: code; the empty panel shows in screenshot shots/integrated-math-3/student-dashboard--default--phone.png

### HSH-8: A finished course shows "Module 1 — Start", which reloads the same page
- Also reported as: HSL-12
- Severity: confuses
- Apps and route: IM3 `/student/dashboard`
- File:line: `apps/integrated-math-3/lib/student/dashboard.ts:186`; `apps/integrated-math-3/app/student/dashboard/page.tsx` (Continue banner)
- What the user sees now: after all lessons are complete, the banner title is "Module 1" and "Start →" links to `/student/dashboard?complete=module-1`.
- Exact change: return no `continueUrl`. Show "All lessons complete" with a link to Study Hub.
- How to check: unit test with all lessons complete. No Start link appears.
- Size: S
- Evidence: code

### HSH-11: No app header has a link to the student's own work
- Severity: confuses
- Apps and route: IM1, IM2, IM3, PC, all pages
- File:line: `apps/integrated-math-3/components/header-simple.tsx:7-9` and the same file in each app
- What the user sees now: the header has Home, Curriculum and (IM3) Preface. Home is the marketing page with "Sign In", also for a signed-in student. The dashboard is only in the avatar menu (initials).
- Exact change: for a signed-in student, show "Dashboard" and (IM3) "Study" in the header, or (PC) "Dashboard" and "Lessons". Send the brand link and `/` to the dashboard.
- How to check: from any page, one click reaches the dashboard.
- Size: M
- Evidence: screenshot shots/integrated-math-1/student-dashboard--default--laptop.png, shots/integrated-math-3/student-dashboard--default--laptop.png, shots/pre-calculus/curriculum--default--laptop.png

### HSH-19: IM2 practice has no entry link and no way back
- Severity: confuses
- Apps and route: IM2 `/student/practice`
- File:line: `apps/integrated-math-2/app/student/practice/page.tsx:20-34`; `apps/integrated-math-2/app/student/dashboard/page.tsx`
- What the user sees now: no link in IM2 goes to this page. It has two fixed topics, two `h1` titles and no link to the dashboard. When done it says only "Practice complete."
- Exact change: add "Practice" to the dashboard. Add "Back to My lessons". Show one title and the two topics as sections.
- How to check: reach the page from the dashboard and go back.
- Size: S
- Evidence: screenshot shots/integrated-math-2/student-practice--default--phone.png (local test data: both topics show "not available")

### HSH-20: IM3 knowledge state has no entry link and lists no actions
- Severity: confuses
- Apps and route: IM3 `/student/knowledge-state`
- File:line: `apps/integrated-math-3/app/student/knowledge-state/page.tsx:66-183`
- What the user sees now: no page links here. It shows "Blocked: N" with no list. Skills are plain text. The "Ready" and "Blocked" states give no next step.
- Exact change: link it from the dashboard as "My skills". Put "Recommended next" first, with links to lessons. Remove the Blocked count. Collapse long lists. Add "Back to Dashboard".
- How to check: from the dashboard, open a recommended skill in two clicks.
- Size: M
- Evidence: screenshot shots/integrated-math-3/student-knowledge-state--default--phone.png

### HSH-40: The empty Daily Practice page praises a student who did no work
- Also reported as: HSP-43
- Severity: confuses
- Apps and route: IM3 `/student/practice`
- File:line: `apps/integrated-math-3/components/student/EmptyPracticeState.tsx:19-40`
- What the user sees now: a new student reads "Keep up the great work. Your daily practice will be ready soon." under "Come back tomorrow!". A large "+" icon looks like an Add button and does nothing.
- Exact change: write "No practice is due today." and one button, "Continue lesson". Remove the praise, the second sentence and the icon.
- How to check: A new student sees one statement and a link to a lesson.
- Size: S
- Evidence: screenshot shots/integrated-math-3/new-student-practice--empty--phone.png

### HSH-25: Registration shows no confirmation, and PC has no join-class step
- Severity: confuses
- Apps and route: PC, IM1 `/auth/register`
- File:line: `apps/integrated-math-1/app/auth/register/page.tsx:38`; `apps/pre-calculus/app/auth/register/page.tsx`; `apps/pre-calculus/app/student/dashboard/page.tsx:201`
- What the user sees now: After "Create Account" the sign-in page shows with no message. The password rule shows only after an error. PC has no "Join class" form, so a new student sees "No lessons are assigned".
- Exact change: Show "Account created. Sign in." Show the password rule under the field. Give PC a join-class step, or tell the student "Ask your teacher to add you to a class".
- How to check: register a student and follow the screen text to a lesson.
- Size: M
- Evidence: screenshot shots/pre-calculus/student-dashboard--default--phone.png (no join form); code for the redirect

### HSH-41: IM2 shows "Join a class" above the lessons of an enrolled student
- Severity: confuses
- Apps and route: IM2 `/student/dashboard`
- File:line: `apps/integrated-math-2/app/student/dashboard/page.tsx:40-64`
- What the user sees now: the student is in "Period 1", but a class code form is the first block. "Continue" comes after it.
- Exact change: when the student has a lesson, show "Continue" and the lesson list first. Put "Join another class" below the list as a closed section.
- How to check: An enrolled student sees "Continue" first.
- Size: S
- Evidence: screenshot shots/integrated-math-2/student-dashboard--default--phone.png

### HSH-38: IM2 lesson progress bars look full at 0 percent
- Also reported as: HSL-30
- Severity: confuses
- Apps and route: IM2 `/student/dashboard`
- File:line: `apps/integrated-math-2/app/student/dashboard/page.tsx:79-84`
- What the user sees now: under "0 of 10 phases complete" a solid grey bar fills the full width. The `progress` element has no style.
- Exact change: use a styled bar: a light track and a filled part in the course colour. Keep the accessible label and value.
- How to check: At 0 the track is empty. At 5 of 10 one half is filled.
- Size: S
- Evidence: screenshot shots/integrated-math-2/student-dashboard--default--laptop.png, shots/integrated-math-2/student-dashboard--default--phone.png (headless browser on a dev server; the native bar can look different in other browsers)

### HSH-26: Curriculum pages hide lessons or look clickable
- Also reported as: HSL-13
- Severity: confuses
- Apps and route: IM3, IM2 `/curriculum`
- File:line: `apps/integrated-math-3/app/curriculum/page.tsx:78-90`; `apps/integrated-math-2/app/curriculum/page.tsx:61`
- What the user sees now: IM3 shows 4 lessons and "+N more lessons" with no control. No lesson is a link. IM2 lessons change colour on hover but do nothing. IM1 and PC lessons are links.
- Exact change: show all lessons. Link each lesson (sign-in if necessary). If a link is not possible, remove the hover style. Underline the lesson links in PC. Hide the sign-in block in IM3 for a signed-in student.
- How to check: each listed lesson is visible and behaves the same in each app.
- Size: M
- Evidence: screenshot shots/integrated-math-3/curriculum--default--phone.png, shots/integrated-math-2/curriculum--default--phone.png, shots/integrated-math-1/curriculum--default--phone.png

### HSH-28: Practice test questions show raw math text
- Severity: confuses
- Apps and route: IM3 `/student/study/practice-tests/[moduleNumber]`
- File:line: `apps/integrated-math-3/lib/practice-tests/modules/module-3.ts:18`; `apps/integrated-math-3/components/student/PracticeTestEngine.tsx` (prompt and choices as plain text)
- What the user sees now: "x^3 - 2x^2 - 5x + 6 = 0". Lessons render real math.
- Exact change: write math as LaTeX in the question banks and render prompts, choices and explanations with the lesson math renderer. Keep answer matching on the source string.
- How to check: no `^` shows in any module test.
- Size: M
- Evidence: screenshot shots/integrated-math-3/study-practice-test--after-answer-1--phone.png ("(x - 3)^2" in the question and the explanation)

### HSH-14: The flashcard shows an internal ID under each term
- Also reported as: HSP-30
- Severity: confuses
- Apps and route: IM3 flashcards and SRS Review (shared component)
- File:line: `packages/study-hub-core/src/study/base-session.tsx:124`, `:131`
- What the user sees now: the term, then a code text such as `axis-of-symmetry`.
- Exact change: remove both `slug` lines.
- How to check: the card shows the term and definition only.
- Size: S
- Evidence: code

### HSH-24: Sign-in loses the page the student wanted
- Severity: confuses
- Apps and route: IM3 dashboard, study, practice and knowledge pages; IM1 `/student/*`
- File:line: `apps/integrated-math-3/app/student/practice/page.tsx` (`requireStudentSessionClaims("/auth/login")`, also in the study pages); `apps/integrated-math-1/app/auth/login/page.tsx:30`
- What the user sees now: after sign-in the student lands on the dashboard, not on the bookmarked page. IM1 also sends a teacher to the student route first.
- Exact change: pass the real page path as the return path. IM1: accept `/student/...` paths and choose the dashboard by role.
- How to check: open a study URL signed out, sign in, arrive at that URL.
- Size: M
- Evidence: code

### HSH-18: Study tools and settings differ between the four courses
- Severity: confuses
- Apps and route: IM1, IM2, PC compared with IM3
- File:line: `apps/integrated-math-3/app/student/study/page.tsx`; no `app/student/study` in IM1, IM2, PC
- What the user sees now: only IM3 has Study Hub, flashcards, matching, speed round, review, practice tests and knowledge state. Settings differ: IM3 changes the password; IM2 changes the theme; PC has read-only text; IM1 has none. IM1 practice has a dashboard link; IM2 practice has none.
- Exact change: make one student shell with the same dashboard order, menu and settings (password, theme). Treat new study modes in other courses as a product decision for the owner.
- How to check: the same task has the same place in each app.
- Size: L
- Evidence: screenshot shots/integrated-math-2/settings--default--phone.png, shots/pre-calculus/settings--default--phone.png, shots/integrated-math-3/settings--default--phone.png, shots/integrated-math-1/student-practice--default--phone.png

### HSH-27: No app has its own 404 or error page
- Also reported as: HSL-19
- Severity: confuses
- Apps and route: IM1, IM2, IM3, PC
- File:line: no `app/not-found.tsx` or `app/error.tsx`; only `apps/integrated-math-2/app/student/lessons/[slug]/not-found.tsx`
- What the user sees now: a wrong link or a failed data load shows the framework default with no next step. IM3 `/curriculum` has no error state.
- Exact change: add one shared not-found and error page: "Page not found" or "Something went wrong", with "Try again" and "Go to dashboard". Add a shared `loading` page. For a lesson with zero phases, write "This lesson is not ready yet." Replace "Content Block Error" with "This part did not load."
- How to check: open `/nothing`; a link back is present.
- Size: M
- Evidence: screenshot shots/integrated-math-3/unknown-url--signedout--phone.png (default "404 This page could not be found" with no link)

### HSH-10: IM1 has three links to pages that do not exist
- Also reported as: HSL-14, HST-8
- Severity: confuses
- Apps and route: IM1, all pages (user menu, footer)
- File:line: `packages/app-shell/src/components/UserMenu.tsx:23`; `apps/integrated-math-1/components/footer.tsx:7`, `:15`
- What the user sees now: "Settings" in the user menu, and "Preface" and "Gradebook" in the footer, give a 404. IM1 has no `app/settings`, `app/preface` or `app/teacher/gradebook`.
- Exact change: add the pages, or remove the links (give `UserMenu` a way to hide Settings). A `settingsHref={null}` option on `UserMenu` can hide Settings. As an alternative, add a settings page as in IM2.
- How to check: each header, menu and footer link in IM1 returns a page.
- Size: M
- Evidence: code; `shots/INDEX.md` observation 13 (the Gradebook link returns 404)

### HSH-13: The user menu stays open after navigation and sends parents to a teacher page
- Severity: confuses
- Apps and route: IM1, IM2, IM3, PC, all pages
- File:line: `packages/app-shell/src/components/UserMenu.tsx:53`, `:70`
- What the user sees now: the menu is a `<details>`. It does not close on a link click or an outside click. Its button has no name, only initials. "Dashboard" goes to `/teacher/dashboard` for each role that is not student, also for an IM3 parent.
- Exact change: close on navigation, Escape and outside click. Add `aria-label="Account menu"`. Send parents to `/parent`.
- How to check: select Settings; the menu closes. A parent's Dashboard opens `/parent`.
- Size: S
- Evidence: code

### HSL-20: IM3 teacher who opens a student lesson gets a 404 page
- Also reported as: HST-32
- Severity: confuses (the teacher cannot see the lesson at all)
- Apps and route: IM3 `/student/lesson/[lessonSlug]` and all `/student/*` pages, teacher and admin
- File:line: apps/integrated-math-3/lib/auth/server.ts:220, :224 (`redirect("/teacher")`); apps/integrated-math-3/app/teacher has no `page.tsx`; app/student/layout.tsx
- What the user sees now: The teacher goes to `/teacher`, which does not exist. IM1, IM2 and PC redirect to `/teacher/dashboard`, which exists, so they do not have this fault. They still do not show the student lesson.
- Exact change: Redirect to `/teacher/dashboard`. Then give teachers a lesson preview: the existing `/teacher/lesson` routes, linked from the message, or read access to the student page. The preferred redirect target is `/teacher/lesson/<same slug>`.
- How to check: A teacher opens a student lesson URL and gets a page with content, not 404.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-on-student-lesson--teacher--laptop.png (dev server); cause: code

### HST-7: No first screen says who needs help or what to do next
- Severity: confuses
- Apps and route: IM1, IM2, IM3, PC `/teacher/dashboard`
- File:line: apps/integrated-math-3/convex/teacher.ts:62; apps/integrated-math-1/app/teacher/dashboard/page.tsx:164; apps/integrated-math-2/app/teacher/dashboard/page.tsx:13
- What the user sees now: 
  - IM3 marks a student "behind" when progress through the whole course is less than 50%. Almost all started students are "behind" for half of the year. The table sorts by name.
  - IM2 shows only class names.
  - IM1 shows student names as plain text, without progress or a link.
  - PC shows a closed roster. The teacher must open each student to find ungraded work.
- Screen (IM3): "Avg Progress 0%" while two students show 0.3% and 2%. Rows show "4/1173" and "24/1173". A student who finished the one started lesson shows "behind".
- Exact change: use one dashboard block in all apps: "To review" (ungraded answers and pending confirmations, with links) and "Check in" (not active for 7 days, or behind the assigned lessons). Calculate "behind" from assigned lessons.
- How to check: with one ungraded answer and one inactive student, both names show on the first screen.
- Size: L
- Evidence: screenshot integrated-math-3/teacher-dashboard--teacher--laptop.png, integrated-math-1/teacher-dashboard--teacher--laptop.png, integrated-math-2/teacher-dashboard--teacher--laptop.png, pre-calculus/teacher-dashboard--teacher--laptop.png

### HST-6: A teacher cannot find one class in IM3
- Severity: confuses
- Apps and route: IM3 `/teacher/dashboard`, `/teacher/students`, `/teacher/gradebook`, `/teacher/competency`
- File:line: apps/integrated-math-3/app/teacher/students/page.tsx:404
- What the user sees now: The four pages have no class filter and no search. A teacher reads one long list to find the students of one class. IM2 has classes. PC has one roster for all classes.
- Exact change: add one class selector that stays in the URL, plus a name search. Group the PC roster by class.
- How to check: with two classes, each page can show one class only.
- Size: L
- Evidence: screenshot integrated-math-3/teacher-students--teacher--laptop.png, integrated-math-3/teacher-gradebook--teacher--laptop.png

### HST-11: IM3 gradebook lesson titles are cut to about 80 px
- Severity: confuses
- Apps and route: IM3 `/teacher/gradebook`
- File:line: apps/integrated-math-3/app/teacher/gradebook/page.tsx:88
- What the user sees now: each column header is one truncated line. A hover tooltip is the only full title. A phone and a keyboard cannot use it. "Gradebook" shows no scores.
- Screen: three columns read "Solving Qua..." and cannot be told apart, at both widths.
- Exact change: header = lesson number plus two title lines. Rename the page "Progress", or add scores.
- How to check: a teacher can tell all columns apart at 1280 px and 375 px.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-gradebook--teacher--laptop.png, integrated-math-3/teacher-gradebook--teacher--phone.png

### HST-30: IM3 teacher pages have no side margin on a phone
- Severity: confuses
- Apps and route: IM3 `/teacher/dashboard`, `/gradebook`, `/competency`, `/students`, `/units`, `/students/[id]/competency`, `/settings`
- File:line: apps/integrated-math-3/app/teacher/dashboard/page.tsx:67; gradebook/page.tsx:42; students/page.tsx:371; units/page.tsx:50; competency/CompetencyHeatmapClient.tsx:23
- What the user sees now: titles, buttons, cards and tables touch the screen edges. One dashboard stat card reaches the right edge. The cause is `max-w-* mx-auto py-8` with no horizontal padding, and no padding in `app/teacher/layout.tsx`.
- Exact change: add `px-4 sm:px-6` one time in `app/teacher/layout.tsx` and in the settings page.
- How to check: at 390 px, each IM3 teacher page has 16 px margins.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-dashboard--teacher--phone.png, integrated-math-3/teacher-gradebook--teacher--phone.png, integrated-math-3/teacher-units--teacher--phone.png, integrated-math-3/teacher-settings--teacher--phone.png

### HST-10: IM2 gradebook is only in the footer and does not show who is behind
- Severity: confuses
- Apps and route: IM2 `/teacher/gradebook`
- File:line: apps/integrated-math-2/app/teacher/dashboard/page.tsx:13; app/teacher/gradebook/page.tsx:55
- What the user sees now: the dashboard and class page have no Gradebook link. Cells show "3 / 6" without state color. The name column does not stay visible on horizontal scroll. Pagination has "Next students" but no way back.
- Screen: the test data has one lesson, so horizontal scroll was not visible. The student name is bold text without link style.
- Exact change: add Gradebook links on the dashboard and class page. Use the IM3 state words and colors. Make the name column sticky. Add "Previous students".
- How to check: reach the gradebook from a class page. Scroll at 375 px and the names stay.
- Size: M
- Evidence: screenshot integrated-math-2/teacher-gradebook--teacher--laptop.png, integrated-math-2/teacher-gradebook--teacher--phone.png, integrated-math-2/teacher-class--teacher--laptop.png

### HST-12: PC has no list of answers to grade, and the dashboard is one long form page
- Severity: confuses
- Apps and route: PC `/teacher/dashboard`, `/teacher/gradebook`
- File:line: apps/pre-calculus/components/course/TeacherCourse.tsx:504; :528; :596
- What the user sees now: 
  - Grading path: open gradebook -> open a student -> "Review written responses" -> find "Awaiting review". The teacher repeats this for each student.
  - "Open a student's practice results to check classroom introductions" does not name the students.
  - The dashboard stacks introductions, create class, enroll, assign lesson and the full roster.
  - Each open student shows enrollment forms, a competency form and all practice results.
  -
- Screen: with no students, the page says "No students are enrolled in your active classes." and gives no next step. The roster and grading parts of this finding are from code.
- Exact change: add "Answers to review (N)" at the top, with student links. Name the students with pending introductions. Move class setup to a Classes page. Put enrollment and competency on the student page. See HSH-21 for headings.
- How to check: from the dashboard, open an ungraded answer in one click.
- Size: L
- Evidence: screenshot pre-calculus/teacher-dashboard--teacher--laptop.png (layout and empty state)

### HST-5: "Retention" shows the wrong quantity as a percent
- Severity: confuses
- Apps and route: IM3 `/teacher/dashboard/srs`
- File:line: apps/integrated-math-3/convex/teacher.ts:1640; convex/teacher/srs_queries.ts:439
- What the user sees now: the value is the mean card `stability` (a number of days). The panels multiply it by 100 and add "%". A stability of 3.5 days shows "350%". The value is green from 0.8 days.
- Note: the page does not render now (HST-4). This fault shows after the HST-4 fix.
- Exact change: calculate recall probability from stability and elapsed time with the SRS engine. As an alternative, show "Memory strength: N days" without the color thresholds.
- How to check: a test with stability 3.5 never shows more than 100%.
- Size: M
- Evidence: code

### HST-24: IM3 practice review gives praise when there is no data
- Severity: confuses
- Apps and route: IM3 `/teacher/dashboard/srs`
- File:line: apps/integrated-math-3/components/teacher/srs/MisconceptionPanel.tsx:114; WeakObjectivesPanel.tsx:95; StrugglingStudentsPanel.tsx:142
- What the user sees now: "Students are showing strong understanding", "All objectives on track" and "All students are on track with their practice", also when no student practiced. The queries also return empty lists on errors.
- Note: the page does not render now (HST-4). This fault shows after the HST-4 fix.
- Exact change: with no cards: "No practice data yet." With data and no problems: "No students flagged." On a query error: "Could not load. Try again."
- How to check: an empty class shows "No practice data yet".
- Size: M
- Evidence: code

### HST-33: IM3 student page is a list of every lesson in the course
- Severity: confuses
- Apps and route: IM3 `/teacher/students?id=…`
- File:line: apps/integrated-math-3/app/teacher/students/page.tsx (StudentDetailView, `units.map`)
- What the user sees now: all lessons of nine units show as large cards, most at 0%. The page is about 10,000 px high. Each heading reads "Unit 1 Module 1". Each card has "Review responses", also when no response exists.
- Exact change: show "Current" and "Started" lessons first. Put other units in closed sections. Show "Review responses" only when responses exist. Use "Module" or "Unit", not both.
- How to check: for a student with one started lesson, that lesson and nine closed units fit on two screens.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-student-detail--teacher--laptop.png, integrated-math-3/teacher-student-detail--teacher--phone.png

### HST-34: IM3 scores by standard show empty tables without an empty state
- Severity: confuses
- Apps and route: IM3 `/teacher/competency`, `/teacher/students/[id]/competency`
- File:line: apps/integrated-math-3/components/teacher/CompetencyHeatmapGrid.tsx:36; components/teacher/StudentCompetencyDetailGrid.tsx
- What the user sees now: with no scores, the heatmap shows 62 columns of "—". The student page shows four paragraphs, two filters, "No linked Independent work", then 62 rows of "—". On a phone, the table columns after "Unit" are off screen.
- Exact change: if no score exists, say "No scores yet." with a link to the gradebook. On the student page, show standards with data first and close the rest. Keep one sentence of help.
- How to check: a student without scores sees one short message.
- Size: M
- Evidence: screenshot integrated-math-3/teacher-competency--teacher--laptop.png, integrated-math-3/teacher-student-competency--teacher--laptop.png, integrated-math-3/teacher-student-competency--teacher--phone.png

### HST-14: PC forms use the button "Save" for all actions and give one general error
- Severity: confuses
- Apps and route: PC `/teacher/dashboard`
- File:line: apps/pre-calculus/components/course/TeacherCourse.tsx:100; :614; app/api/teacher/course/route.ts:116
- What the user sees now: Create class, Enroll, Assign, enrollment status and mastery all say "Save", then "Saved.". A wrong username gives "Check the selected class, student, and lesson." Withdraw has no confirmation.
- Exact change: use "Create class", "Enroll student", "Assign lesson", "Update enrollment", "Record mastery". Say "No student has this username." Confirm before withdrawal. Clear the input after success.
- How to check: each button names its action. A wrong username gives the specific message.
- Size: M
- Evidence: screenshot pre-calculus/teacher-dashboard--teacher--laptop.png ("Save" under "Create a class"); other parts from code

### HST-22: IM3 Lessons page prints URL paths and has no preview link
- Severity: confuses
- Apps and route: IM3 `/teacher/lessons`
- File:line: apps/integrated-math-3/app/teacher/lessons/page.tsx:99, :118, :202
- What the user sees now: under each title is the text "/teacher/lesson/<slug>". It is not a link. An unavailable lesson shows its database id. A failed assignment throws to a general error screen.
- Screen: each assigned lesson shows only a red "Unassign" button. No "Assigned" label exists, so the page looks like a list of delete actions.
- Exact change: replace the path with a "Preview" link. Show the lesson title, not the id. Show the error on the page. Add an "Assigned" mark and use a neutral color for "Unassign".
- How to check: Preview opens the lesson. No path or id is visible.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-lessons--teacher--laptop.png, integrated-math-3/teacher-lessons--teacher--phone.png

### HST-9: IM3 teacher sidebar has a 404 item, covers the header, and shows on one page only
- Severity: confuses
- Apps and route: IM3 `/teacher/lessons`
- File:line: apps/integrated-math-3/components/teacher/TeacherNavigation.tsx:18; TeacherNavigation.tsx:36
- What the user sees now: "Settings" opens `/teacher/settings`, which does not exist. On a phone, the menu button covers the course badge in the header and touches "IM3". The sidebar exists on this page only.
- Exact change: point Settings to `/settings`. Put the menu button below the header. Do this as part of HST-3.
- How to check: Settings opens. At 375 px the brand is fully visible.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-lessons--teacher--phone.png, integrated-math-3/teacher-lessons--teacher--laptop.png

### HST-20: IM3 Units page shows Module 1 only
- Severity: confuses
- Apps and route: IM3 `/teacher/units`
- File:line: apps/integrated-math-3/app/teacher/units/page.tsx:46, :159
- What the user sees now: "Units Overview" lists one module of nine. "View Progress" always opens unit 1. The coverage table has rotated lesson numbers 1 to 8 without titles, and color dots without text. Most dots are empty.
- Exact change: add the nine-unit selector from the gradebook. Use one word, "Module" or "Unit". Add text or a symbol in each coverage cell.
- How to check: module 5 lessons and progress are reachable.
- Size: M
- Evidence: screenshot integrated-math-3/teacher-units--teacher--laptop.png, integrated-math-3/teacher-units--teacher--phone.png

### HST-18: Class codes are 36-character ids
- Severity: confuses
- Apps and route: IM1 `/teacher/dashboard`; IM2 `/teacher/classes/[id]`
- File:line: apps/integrated-math-1/app/teacher/dashboard/page.tsx:153; apps/integrated-math-2/app/teacher/classes/[id]/page.tsx:34
- What the user sees now: students must type a random UUID. There is no copy button. IM1 does not say where the student enters it (the student dashboard).
- Screen: the test data has a short seed code ("UIREVIEWCLASS01"). A class made in the UI gets a UUID (`app/teacher/actions.ts:15`, IM1 `app/teacher/dashboard/actions.ts:17`).
- Exact change: use a 6 to 8 character code without look-alike characters. Add "Copy". IM1: "Students enter this code on their dashboard." Keep rate limits on code entry.
- How to check: a new class shows a short code that a student can type.
- Size: M
- Evidence: screenshot integrated-math-2/teacher-class--teacher--laptop.png (layout; code length from code)

### HST-36: IM2 links and list rows look like plain text
- Severity: confuses
- Apps and route: IM2 `/teacher/dashboard`, `/teacher/classes/[id]`, `/teacher/gradebook`, `/admin/curriculum`
- File:line: apps/integrated-math-2/app/teacher/dashboard/page.tsx:53; app/teacher/classes/[id]/page.tsx:31; app/teacher/gradebook/page.tsx; app/admin/curriculum/page.tsx:29
- What the user sees now: the class "Period 1", "My classes", student names, draft titles and "Open the original worksheet" have no underline, color or arrow. A teacher cannot see that the class card opens the class.
- Exact change: add a link style (underline) to these links. Make the full class card the link and add "Open".
- How to check: each link can be identified without hover, also on a phone.
- Size: M
- Evidence: screenshot integrated-math-2/teacher-dashboard--teacher--laptop.png, integrated-math-2/teacher-class--teacher--laptop.png, integrated-math-2/admin-curriculum-draft--admin--laptop.png

### HST-16: Test and check pages carry draft labels, caveats and row numbers
- Severity: confuses
- Apps and route: all four `/teacher/assessments`
- File:line: packages/app-shell/src/components/AssessmentForms.tsx:23; StandardCheck.tsx:185, :218; apps/integrated-math-3/app/teacher/assessments/StandardCheck.tsx:28, :120; apps/pre-calculus/app/teacher/assessments/page.tsx:160
- What the user sees now: "These drafts need teacher review", "Draft for teacher review", "Skill row 14", and "Withdrawn" or "On hold" without an explanation. IM3 also shows "The local report has no MAP Growth area". Three or more paragraphs come before the first test. The IM3 page is 13,000 px high on a laptop and 18,400 px on a phone. PC is 13,600 px and IM2 is 10,100 px on a phone.
- Exact change: keep one short instruction line per section, with details closed. Remove "Skill row N". Move draft and hold status to the curriculum team, or add one clear line that says what the teacher can use. IM3 `On hold` items: show only if usable.
- How to check: the first test block is visible without scroll at 1366x768 and 390x844. No "Skill row" text remains.
- Size: M
- Evidence: screenshot integrated-math-3/teacher-assessments--teacher--laptop.png, integrated-math-3/teacher-assessments--teacher--phone.png, pre-calculus/teacher-assessments--teacher--laptop.png, integrated-math-2/teacher-assessments--teacher--phone.png

### HST-17: Classroom confirmation has four names, internal words and weak results
- Severity: confuses
- Apps and route: IM1 dashboard; IM2 student page; IM3 students; PC dashboard
- File:line: apps/integrated-math-2/components/teacher/PerpendicularBisectorExposureForm.tsx:32; apps/integrated-math-1/components/teacher/TranslationExposureForm.tsx:102
- What the user sees now: the buttons are "Confirm instruction", "Confirm teacher exposure", "Confirm graph instruction" and "Confirm classroom introduction". IM2 says "Teacher exposure recorded", keeps the button, and gives no retry advice. IM1 and IM3 show an ISO time. IM1 and IM3 show the form at the page end, also when nothing waits.
- Exact change: one shared component: "Confirm that you taught this", "Saved", "Not saved. Try again.", local date. Hide it when nothing waits.
- How to check: the four apps show the same words.
- Size: M
- Evidence: code

### HST-13: PC shows internal activity ids in practice results
- Severity: confuses
- Apps and route: PC `/teacher/dashboard`, `/teacher/gradebook`
- File:line: apps/pre-calculus/components/course/TeacherCourse.tsx:430
- What the user sees now: rows read "<activity id>.guided_practice: 2/3". Teacher feedback text follows on the same line.
- Exact change: show "Topic 1.5 · Least degree · Guided · 2/3 · date". Put feedback on its own line.
- How to check: no row contains "." id syntax or "_practice".
- Size: S
- Evidence: code

### HST-15: Teachers must copy raw data rows and skill ids into a different report
- Severity: confuses
- Apps and route: IM1 dashboard answers; IM2 student page; IM3 student competency; PC student responses
- File:line: apps/integrated-math-1/components/teacher/ClassAnswers.tsx:92, :173; apps/integrated-math-2/app/teacher/students/[id]/page.tsx:142; apps/integrated-math-3/components/teacher/StudentCompetencyDetailGrid.tsx:322; apps/pre-calculus/app/teacher/gradebook/[student]/page.tsx:231
- What the user sees now: screens show tab-separated rows with several paragraphs of copy and paste instructions. They ask the teacher to search by a code-style skill id. IM2 puts the block before the student answers.
- Exact change: move all export blocks into one closed "Export" control at the page end, with one "Copy" button and one sentence. Show skill names, not ids. Remove the rows where the report can read the data.
- How to check: the first screen of a student page shows answers, not export text.
- Size: L
- Evidence: code

### HST-19: IM1 dashboard looks like a landing page and shows review status data
- Severity: confuses
- Apps and route: IM1 `/teacher/dashboard`
- File:line: apps/integrated-math-1/app/teacher/dashboard/page.tsx:27, :80, :104
- What the user sees now: a large emoji, centered hero text, and "Back to Home" as the primary button. Classes start below this. A fixed "Preview Lesson 1.1 practice" block shows "Skill review · <status>" and "Practice review · <status>".
- Screen: on a phone, the first screen shows the emoji, the title, text and four buttons. No class content is visible.
- Exact change: left-aligned "My classes" title as in IM2. Remove the emoji, hero space and "Back to Home". Move the Lesson 1.1 preview to the lesson page and remove the status lines.
- How to check: the class list is visible without scroll on a laptop and a phone.
- Size: S
- Evidence: screenshot integrated-math-1/teacher-dashboard--teacher--laptop.png, integrated-math-1/teacher-dashboard--viewport--phone.png

### HST-21: IM3 dashboard has a filter with one choice and raw status values
- Severity: confuses
- Apps and route: IM3 `/teacher/dashboard`
- File:line: apps/integrated-math-3/app/teacher/dashboard/page.tsx:75, :203
- What the user sees now: the "Module" select has only "Module 1" and changes nothing. Status shows "on-track", "behind", "not-started". "behind" is yellow here and red on the student page.
- Exact change: remove the select. Use the same labels and colors as `students/page.tsx:65-71`.
- How to check: no dead select. Both pages show the same label and color.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-dashboard--teacher--laptop.png, integrated-math-3/teacher-students--teacher--laptop.png

### HST-23: IM3 content authoring is a mock with internal names
- Severity: confuses
- Apps and route: IM3 `/teacher/content-authoring` (reachable by URL only)
- File:line: apps/integrated-math-3/app/teacher/content-authoring/ClientComposer.tsx:44; components/teacher/content-authoring/LessonComposer.tsx:670
- What the user sees now: "Save draft" and "Submit for review" call functions that do nothing. The page shows "Authoring — teacher <database id>", "Quadratic functions — Authored seed", "schema-validated activities", buttons such as "graphing-explorer", field names such as "responseVariant ENUM" and "vertex (tuple)", and ids such as "act_0_0_0". Tuple and array fields cannot be edited. See HST-31 for phone width.
- Exact change: remove the route from production until save works. Then use activity names and field labels.
- How to check: the URL gives 404, or a saved draft stays after reload.
- Size: S (remove) or L (complete)
- Evidence: screenshot integrated-math-3/teacher-content-authoring--teacher--laptop.png, integrated-math-3/teacher-content-authoring--teacher--phone.png

## Polish (17)

### HSH-32: Study and dashboard pages have filler text, and footers are too long
- Severity: polish
- Apps and route: IM3 Study Hub and forgot password page; IM1 student dashboard; footers in IM1, IM2, IM3, PC
- File:line: `apps/integrated-math-3/app/student/study/page.tsx`; `apps/integrated-math-1/app/student/dashboard/page.tsx`; `apps/integrated-math-3/app/auth/forgot-password/page.tsx`; the footer component of each app
- What the user sees now: Study Hub has long mode descriptions, emoji icons and mixed button styles. The IM1 dashboard adds two sentences of general advice under "Daily practice". "Teacher Resources" shows to students. On a phone, the footer is often longer than the page content. The forgot password page gives the same instruction twice.
- Exact change: In Study Hub, write one short line for each mode and use one button style. Delete the advice sentences. Show the footer "Teacher Resources" group to teachers only. Give the forgot password instruction once.
- How to check: Each study mode has one line. A student sees no "Teacher Resources" group.
- Size: M
- Evidence: screenshot shots/integrated-math-1/student-dashboard--default--phone.png, shots/integrated-math-3/study-hub--default--phone.png, shots/integrated-math-3/auth-forgot-password--signedout--phone.png

### HSL-28: IM3 lesson help button covers lesson content on phones
- Severity: polish
- Apps and route: IM3 `/student/lesson/[lessonSlug]`
- File:line: apps/integrated-math-3/components/student/LessonChatbot.tsx:78 (`fixed bottom-6 right-6`)
- What the user sees now: The round button lies over text, sliders and input fields at the right edge.
- Exact change: Add bottom space to the lesson page, and use a smaller button on phones or put it in the lesson header.
- How to check: At 390 px, the student can scroll each control clear of the button.
- Size: S
- Evidence: screenshot integrated-math-3/lesson-m6-l1--default--phone.png (a full-page capture shows the button at one fixed height)

### HSL-32: Long IM3 lesson titles are cut on phones
- Severity: polish
- Apps and route: IM3 `/student/lesson/[lessonSlug]`
- File:line: packages/lesson-renderer/src/textbook/LessonPageLayout.tsx:68 (`truncate`)
- What the user sees now: The header shows "Logarithms and Logarithmic F...".
- Exact change: Let the title wrap to two lines.
- How to check: The full title of module 6 lesson 1 shows at 390 px.
- Size: S
- Evidence: screenshot integrated-math-3/lesson-m6-l1--default--phone.png

### HSP-42: Pre-Calculus skill check result does not mark the parts
- Severity: polish
- Apps and route: Pre-Calculus `/student/lessons/[topic]/checks/[id]`
- File:line: code location not traced; start at `apps/pre-calculus/components/student/TransferPractice.tsx`
- What the user sees now: "Result · 1/4" is followed by three explanations in one text block. No part says "Not correct" or shows the chosen answer, and the correct part is not named. The old answers stay selected below with no button.
- Exact change: List each part with "Correct" or "Not correct", the student answer and the explanation. Put the marks next to the radio groups.
- How to check: The student can see which part is correct.
- Size: S
- Evidence: screenshot pre-calculus/component-skill-check--after-wrong--phone.png

### HSP-28: Lesson checks: no retry of the same question
- Severity: polish
- Apps and route: IM1, IM2, IM3 and Pre-Calculus lesson pages
- File:line: packages/lesson-renderer/src/components/LessonChecks.tsx:153,178-231
- What the user sees now: After a check the options are disabled. A wrong entry answer shows only 'Check one step to find out where you need help.' A retry is available only through the step path. No screenshot shows an answered lesson check.
- Exact change: After the step check add a button 'Try the question again'.
- How to check: A wrong answer can be retried.
- Size: S
- Evidence: code

### HSP-24: IM2 bisector guided hint button is disabled without a reason
- Severity: polish
- Apps and route: IM2 `/student/practice`
- File:line: apps/integrated-math-2/components/student/PerpendicularBisectorPilot.tsx:326-333
- What the user sees now: 'Show next hint' is disabled until the first check. No text says why.
- Exact change: Add 'Check an answer first to get a hint.' below the button, or enable it from the start.
- How to check: The disabled state has a visible reason.
- Size: S
- Evidence: code

### HSP-26: IM1 support helper has a fixed option order
- Severity: polish
- Apps and route: IM1 `/student/practice` 'Practice with a different example'
- File:line: apps/integrated-math-1/components/student/PracticeSessionProvider.tsx:296-325
- What the user sees now: The two questions always use the same option order. A retry can be passed by memory of position.
- Exact change: Shuffle once per visit.
- How to check: Order changes between visits.
- Size: S
- Evidence: code

### HSP-8: Step-choice guided mode: the default hint quotes the correct option (no current lesson uses this mode)
- Severity: polish
- Apps and route: `StepByStepper` guided mode. The local IM3 data has no guided step-by-step section, and the practice queue guided list has no step-by-step card. Fix it before someone authors a guided item.
- File:line: packages/activity-components/src/components/algebraic/StepByStepper.tsx:152-159,250-256
- What the user sees now: Seed steps have no `hint`. After a wrong choice the hint is: 'Not quite. Look for a step that transforms "<the correct expression>" ...'. This gives the answer. Generated distractors for prose steps fall back to generic text.
- Exact change: Default hint: 'Not correct. Compare each option with the line above. Which operation keeps the equation true?' Never insert `currentStep.expression` into a hint. Author distractors for guided activities.
- How to check: Choose a wrong option. The hint does not contain the correct option text.
- Size: S
- Evidence: code

### HSP-11: Guided quiz mode gives a verdict while the student types (no current lesson uses this mode)
- Severity: polish
- Apps and route: `ComprehensionQuiz` guided mode. The local data has no guided quiz section. Verify the practice queue.
- File:line: packages/activity-components/src/components/quiz/ComprehensionQuiz.tsx:266-322
- What the user sees now: Short-answer and select-all questions show 'Incorrect. Try again!' after the first keystroke or the first checkbox.
- Exact change: Set feedback only after a 'Check' button for short-answer and select-all questions.
- How to check: Type one letter in a guided short answer. No verdict appears.
- Size: S
- Evidence: code

### HSH-33: Two IM3 account pages are unused, and one cannot succeed
- Severity: polish
- Apps and route: IM3 `/auth/update-password`, `/auth/confirm`
- File:line: `apps/integrated-math-3/app/auth/update-password/page.tsx:35-44`; `apps/integrated-math-3/app/auth/confirm/page.tsx`
- What the user sees now: nothing links to them. Update Password always returns "Invalid request body". Confirm says an account was confirmed, but no confirmation step exists.
- Exact change: delete both pages. Settings already changes the password.
- How to check: both routes are gone.
- Size: S
- Evidence: screenshot shots/integrated-math-3/auth-update-password--signedout--laptop.png, shots/integrated-math-3/auth-confirm--signedout--laptop.png

### HST-25: IM3 submission review shows system data and an extra "Review" button
- Severity: polish
- Apps and route: IM3 `/teacher/students?id=…&reviewLesson=…`
- File:line: apps/integrated-math-3/components/teacher/SubmissionReviewPanel.tsx:273, :358
- What the user sees now: each answer has a "Review" toggle that starts open. The solution comes before the student answer. "Timing Evidence", "Wall Clock", "confidence" and misconception tags show as data keys.
- Exact change: remove the toggle when open. Show the student answer first. Close the solution. Show only "Time spent". Map tags to plain text.
- How to check: the answer is the first content under the activity title.
- Size: S
- Evidence: code

### HST-26: Teacher pages show raw and UTC times
- Severity: polish
- Apps and route: IM1 answers; IM2 student page; IM3 student competency; PC responses
- File:line: apps/integrated-math-2/app/teacher/students/[id]/page.tsx:289; apps/integrated-math-1/components/teacher/TranslationExposureForm.tsx:102
- What the user sees now: "2026-03-04T02:11:09.000Z" and "Coordinated Universal Time (UTC)" paragraphs.
- Exact change: one shared date format in the school time zone. Keep ISO only in exports.
- How to check: no "T…Z" string on a teacher screen.
- Size: M
- Evidence: code

### HST-29: Class selectors reload on each arrow key
- Severity: polish
- Apps and route: IM3 `/teacher/dashboard/srs`, `/teacher/lessons`
- File:line: apps/integrated-math-3/app/teacher/dashboard/srs/page.tsx:105; app/teacher/lessons/ClassSelector.tsx:37
- What the user sees now: a keyboard user who moves through the closed select causes a page load on each step in some browsers.
- Exact change: add a "Show class" button, or use links.
- How to check: keyboard users choose the third class with one load.
- Size: S
- Evidence: code

### HST-31: IM3 content authoring is wider than a phone screen
- Severity: polish
- Apps and route: IM3 `/teacher/content-authoring`
- File:line: apps/integrated-math-3/components/teacher/content-authoring/LessonComposer.tsx:505
- What the user sees now: the page is 516 px wide at 390 px. "Reorder down" is outside the card and the header stops short. The control group `flex items-center gap-2` cannot wrap.
- Exact change: add `flex-wrap` to the control groups (lines 505, 601, 719). Not needed if HST-23 removes the route.
- How to check: page width equals 390 px.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-content-authoring--teacher--phone.png

### HST-37: IM3 test list has no card boxes
- Severity: polish
- Apps and route: IM3 `/teacher/assessments`
- File:line: packages/app-shell/src/components/AssessmentForms.tsx:36 (class `card-surface`); apps/integrated-math-3/app/globals.css (no `.card-surface` rule)
- What the user sees now: IM2 and PC show each test block in a box. IM3 shows loose text with large gaps, so blocks are harder to scan.
- Exact change: add `.card-surface` to the IM3 styles, or use `card-workbook` in the shared component.
- How to check: IM3 test blocks have the same box as IM2.
- Size: S
- Evidence: screenshot integrated-math-3/teacher-assessments--teacher--laptop.png, integrated-math-2/teacher-assessments--teacher--phone.png

### HST-28: Same page, different names across apps
- Severity: polish
- Apps and route: all teacher pages
- File:line: packages/app-shell/src/components/AssessmentForms.tsx:19; apps/integrated-math-3/app/teacher/students/[studentId]/competency/page.tsx:51
- What the user sees now: the back link "My classes" opens "Teacher Dashboard" in IM1, IM3 and PC. IM3 "Scores by standard" opens "Competency Heatmap". The detail title is "Student Competency Detail", not the student name. Students and Gradebook pages in IM3 have no link to the dashboard.
- Exact change: one name per page in all apps. Use the student name as the title.
- How to check: each link text matches the target title.
- Size: M
- Evidence: screenshot integrated-math-3/teacher-assessments--teacher--laptop.png, integrated-math-3/teacher-student-competency--teacher--laptop.png

### HST-27: Admin pages differ and give few admin tasks
- Severity: polish
- Apps and route: IM3 `/admin/dashboard`; IM2 `/admin/curriculum`
- File:line: apps/integrated-math-3/app/admin/dashboard/page.tsx:73; apps/integrated-math-2/app/admin/curriculum/[id]/page.tsx:72
- What the user sees now: the IM3 admin page repeats teacher counts and links, and no page links to it. It has no account tasks. IM2 shows raw section kind names as headings.
- Screen (IM2): 50 or more drafts in one long list, each "Revision 2", with no module grouping. Each section has the heading "Text". The IM3 admin page was not captured.
- Exact change: IM3: add accounts and classes (HST-2), or remove the page. IM2: map section kinds to labels.
- How to check: each admin page has one admin-only task, or does not exist.
- Size: M
- Evidence: screenshot integrated-math-2/admin-curriculum-drafts--admin--laptop.png, integrated-math-2/admin-curriculum-draft--admin--laptop.png

## Not checked

- No tablet size.
- No dark mode pictures. Dark mode findings come from code only.
- No keyboard-only pass.
- No AI tutor reply. No provider key was available.
- No production build.
- The cause of the one HTTP 500 in HSP-33.
- IM1: no due item in daily practice and no assigned class lesson.
- IM2: daily practice showed "not available". No IM2 practice task pictures.
- IM3: no practice-queue card pictures.
- IM3: no wrong and right picture pair for discussion cards, graph sketches, word models or the estimate phase.
- IM3: the later lesson shows phase 1 only.
- IM3: the admin page was not captured.
- PC: no wrong and right picture pair for the graph-drawing check.
