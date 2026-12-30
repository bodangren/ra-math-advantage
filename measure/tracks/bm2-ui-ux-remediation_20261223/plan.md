# Business Math interface and usability plan

Local review complete. See [current results](#current-results) for the check and commit for each identifier. Daniel must review the policy items. The school must complete the manual checkpoints.

Use the [specification](./spec.md) and [source report](../../reports/ui-ux-review-bus-math-2026-12-23.md).
Each identifier below refers to one primary finding. Use its route, reproduction steps and expected result.
The specification takes precedence where the recommended fix differs.

Follow the [workflow](../../workflow.md) in every phase.
Update the registry and this plan before and after work. Use existing contracts where possible.
Read the generated Convex guidelines before changing backend code.
For each group, confirm a failing test before the fix. Rerun it after the fix.
If a finding already passes, record the evidence and avoid an unnecessary change.
Record verification beside each task. Keep unresolved findings open.

For each documentation task, run `bash measure/scripts/generate.sh` and `npm run doctor`.
Review generated changes. Run formatting, lint, type checks, relevant tests and builds.
Verify more than 80% coverage for new code. Follow the manual checkpoint protocol before closing each phase.

## Phase 1 — Submissions, scoring and progression

- [~] Task: Define the assessment and phase contracts.
  - [~] Resolve the two policy decisions in the specification with Daniel. Record the approved rules.
  - [x] Trace the published lesson version, inputs, score, attempt limit, saved state and unlock rule for each required activity.
- [x] Task: Test the published assessment paths.
  - [~] Check 88 daily lessons and 13 weekly capstone lessons. Check 228 activity references against the earlier review of 215 references and 120 automatic checks. Use 40 minutes of required work per period. Allow five extra minutes. Verify each two-period workbook block.
  - [x] Exercise all ten limited checks. Test the three 70% thresholds in Lesson 1.11 and the seven 80% thresholds in Units 2–8.
  - [x] Test empty, partial, valid and malformed inputs, duplicate saves, lost connections, exhausted attempts and unauthorized recovery.
- [x] Task: Repair guided work and scoring.
  - [x] BMP-1, BMP-12 — Save, check, revise and submit the 1.4 and 1.7 balance sheets. Verify version updates and rollback with prior work.
  - [x] BMP-2, BMP-3 — Accept equivalent answers. Restore part marks and safe hints. Check each explanation for premature answer disclosure.
  - [x] BMP-26, BMP-20, BMP-11 — Check Lesson 1.1 event analysis. Accept valid commas. Explain missing fields. Require explicit organizer submission.
  - [x] BMP-27 — Block unchanged and empty work on both sides. Apply the approved partial submission rule. Label work awaiting review.
- [x] Task: Repair recovery and the next action.
  - [x] BMP-18, BMP-17 — Restore answers and attempt counts. Retry without reloading. Exercise the approved recovery path after two failures.
  - [x] BMS-7, BMS-16, BMP-29 — Stop repeated saves. Distinguish an incomplete phase from a failed write. Test a phase with two activities and a read-only preview.
  - [x] BMS-1, BMS-17, BMS-10 — Explain each lock. Link to the next lesson or course finish. Resume the most recent eligible work.
- [~] Task: Update assessment documentation and run Measure Doctor. Recheck one complete lesson with the keyboard.
- [ ] Task: Measure - User Manual Verification 'Submissions, scoring and progression' (Protocol in workflow.md)

## Phase 2 — Workbooks, grading and teacher reports

- [x] Task: Define attempt ownership, review states, student feedback, class counts and the effect of a correction.
  - [x] Reuse the existing defense record. Check which fields can appear before and after a teacher decision.
- [x] Task: Test review and access with synthetic classes.
  - [x] Cover missing, late, invalid and successful AI proposals. Test manual grading, criterion overrides, total-only decisions, corrections and retakes.
  - [x] Test two teachers, a transferred student, an inactive account, an empty class and multiple submissions by one student.
- [x] Task: Make each workbook decision clear.
  - [x] BMP-13, BMP-14 — Add multiline explanations. Show safe rubric descriptions and points before submission. Show teacher feedback after review.
  - [x] BMT-16, BMT-15 — Order cell evidence by row. Show one primary save action and a total-only warning. Confirm the result. Offer reopen, next and missing defense actions.
  - [x] BMT-13, BMT-14 — Summarize submissions without internal fields. Test empty results, dialog focus, keyboard dismissal and focus return.
  - [x] BMP-15, BMP-16 — Identify the group under review. Match reflection labels to the actual task.
- [x] Task: Make class reports and account actions reliable.
  - [x] BMT-31, BMT-17 — Show progress, pending work and final results across eight units and the capstone. Provide a compact gradebook key.
  - [x] BMT-1, BMT-3, BMT-2, BMT-32 — Link student names. Put pending reviews first. Replace unsupported risk labels with facts. Provide an empty-class action.
  - [x] BMT-11, BMT-12 — Count unique students per issue. Exclude work awaiting review from accuracy. Name the misconception and a real next action.
  - [x] BMT-4, BMT-6, BMT-7 — Confirm deactivation and password reset. Support reactivation. Refresh related views after account changes.
  - [x] BMT-5, BMT-23, BMT-24 — Validate roster names and rows. Protect one-time login cards against accidental dismissal. Correct print labels and report print failures.
- [~] Task: Update review documentation and run Measure Doctor. Reconcile the queue, gradebook and student view after a retake.
- [ ] Task: Measure - User Manual Verification 'Workbooks, grading and teacher reports' (Protocol in workflow.md)

## Phase 3 — Curriculum, mastery and study

- [x] Task: Connect approved lesson objectives to practice, independent evidence and review rules.
  - [x] Verify the 56 skills and five required links against the existing graph. Preserve teacher introduction and approval requirements.
- [x] Task: Test question alignment, class reporting and study sessions.
  - [x] Check first use, no due work, overdue work, a failed load, a grade correction and a later independent success.
  - [x] Verify that group work, drafts, preliminary grades and total-only decisions cannot establish mastery.
- [~] Task: Repair question banks and skill reports.
  - [~] BMS-8, BMP-19, BMS-23 — Correct titles for Units 1–4. Match Units 5–8 to depreciation, inventory and project costing, financing and integrated modeling. Remove answer cues and unnecessary setup screens.
  - [ ] Obtain approval for revised items. Keep misaligned practice unavailable until it passes the objective checks.
  - [x] BMT-22, BMT-21, BMS-33 — Provide class and individual views with skill names, actionable results and capstone coverage. Separate standards from skill evidence.
  - [x] BMT-18, BMT-19, BMT-20 — Preserve the selected topic for keyboard actions. Separate due today from overdue. Describe cards practiced accurately. Show failures and empty data.
- [x] Task: Make study activities usable.
  - [x] BMS-2, BMP-5, BMP-33 — Offer unseen glossary cards by unit. Support keyboard review. Show accurate caught-up messages.
  - [x] BMP-6, BMP-24, BMS-38 — Keep the same items on first render. Support keyboard matching. Start timed work on request. Give feedback after each round.
  - [x] BMS-18, BMP-10, BMP-25 — Link daily practice. Give consistent results for each input type, including guided accounting.
  - [x] BMS-19, BMS-22, BMS-25, BMS-26 — Apply the unit filter to each mode. Provide a return route. Remove false praise and placeholder statistics.
- [~] Task: Update curriculum and study documentation and run Measure Doctor. Check class and student totals against the same records.
- [ ] Task: Measure - User Manual Verification 'Curriculum, mastery and study' (Protocol in workflow.md)

## Phase 4 — Navigation, lessons and responsive layouts

- [x] Task: Define role-specific routes, safe return paths, lesson content sources and layout limits.
  - [x] Use approved student materials for capstone resources. Keep workbook transfers disabled.
- [x] Task: Test signed-out, student, teacher and preview routes. Cover the first and last lessons, long content, missing pages and small screens.
- [~] Task: Repair navigation and lesson presentation.
  - [x] BMS-36, BMS-4, BMS-30, BMS-31, BMS-11 — Check shared styles in the built app. Restore visible links, phone navigation, role-specific footers, password help and same-site return after sign-in.
  - [x] BMS-3, BMS-9, BMS-12, BMS-34 — Link units and lessons. Simplify the dashboard. Add lesson context, adjacent links, search locations and a useful missing-page action.
  - [~] BMS-5, BMS-6, BMS-13, BMS-14, BMS-15 — Shorten guidance. Match each phase. Render formatted callouts. Provide a saved response field or a clear discussion instruction.
  - [x] BMT-8, BMT-9, BMT-10 — Use actual lesson plans, activities and videos. Check teacher preview, headings, descriptions and adjacent lessons.
  - [x] BMS-20, BMS-21 — Give students capstone instructions. Require sign-in for permitted reference documents. Test signed-out return and access by role.
- [x] Task: Repair small-screen layouts.
  - [x] BMS-37, BMP-28, BMP-9, BMS-39 — Wrap action text. Check sorted notes, equation choices, quiz badges and Speed Round at 390 pixels.
  - [x] BMT-28, BMT-29 — Contain wide tables on teacher lesson and review pages. Keep actions reachable.
- [~] Task: Update route and layout documentation and run Measure Doctor. Test navigation in a later unit and the capstone as a student.
- [ ] Task: Measure - User Manual Verification 'Navigation, lessons and responsive layouts' (Protocol in workflow.md)

## Phase 5 — Accessibility, consistency and classroom checks

- [x] Task: Define focus order, spoken status, theme contrast, print output and local acceptance criteria.
  - [x] List the original report gaps. Separate local checks from school, live provider and deployment checks.
- [~] Task: Test the keyboard, screen reader, focus return, both themes, printed pages and browser reloads with synthetic data.
- [~] Task: Resolve remaining accessibility and presentation issues.
  - [x] BMP-30, BMP-31, BMT-27 — Check contrast for notes, critique prompts, answers, titles and teacher statuses. Provide text for color signals.
  - [x] BMP-32, BMS-32, BMP-22, BMP-21 — Preserve selected options. Remove duplicate headings, internal labels, typing logs and false status announcements.
  - [x] BMS-43, BMS-42, BMS-41, BMS-40 — Keep help and carousel controls clear of content. Check study card spacing and preface width.
  - [x] BMS-35, BMT-25, BMT-26, BMT-35 — Remove repeated settings. Align teacher headings and print output. Preserve visible focus and spacing in the workbook panel.
  - [x] BMT-34 — Restore the development component review page. Resolve the existing asynchronous result before displaying it. Keep the page unavailable in production. Preserve the current hash scope.
- [~] Task: Verify the local classroom flow on a production build.
  - [~] Repeat the phone and laptop checks. Add a tablet, zoom, touch, mouse dragging, keyboard-only use and assistive technology.
  - [~] Exercise correct and incorrect group workbooks, spreadsheet evaluation, later tiered checks, student capstone, teacher dialogs, printed login cards and simulated tutor responses.
  - [~] Rehearse submission, grading, correction, retake and live defense recording. Verify progress, skill evidence and due dates after a reload.
  - [x] Reconcile the 101 findings and 21 classroom blockers. Record observed results, remaining gaps and the teacher decision.
  - [~] Refer school timing, shared-address sign-in, live grading comparisons and deployed checks to the owners in the specification. Keep release status separate.
- [~] Task: Update documentation and run Measure Doctor. Record the final automated checks and local acceptance evidence.
- [ ] Task: Measure - User Manual Verification 'Accessibility, consistency and classroom checks' (Protocol in workflow.md)

## Current results

The [classroom review](../graph-node-practice-program_20260907/bm2-package-3.md) records the student and teacher checks. The 17 blocker tasks overlap this list. The source report has 101 primary items. Seven more identifiers refer to those items. A local fix does not authorize publication.

The local tests cover 228 linked activities. The old report counted 215. Use the published set for testing. Keep the two unlinked Unit 1 records for history. Use the existing two-attempt limit. Partial work requires confirmation. The teacher must judge missing evidence. Live grading, device checks, manual acceptance, coverage measurement and classroom timing remain open. Measure Doctor checks existing generated files. The shared files belong to the high school thread.

| Item | Local status | Commit | Evidence |
| --- | --- | --- | --- |
| BMP-1 | Fixed | 591b1ce41, 45b5b3206 | The published 1.7 sheet has eight target cells. The guided balance and renderer tests keep incorrect work editable and accept the completed sheet. |
| BMS-36 | Fixed | 538b11f23 | globals.css scans the shared app shell. course-navigation.spec.ts covers link visibility and contrast. |
| BMS-37 | Fixed | 110631ef7, 4a3fc8a7c | Speed Round answers wrap at automatic height. class-layout.spec.ts covers the preface and quiz choices. |
| BMP-2 | Fixed | 591b1ce41, f0339159b, a8e121931 | The seed has 53 choices and 155 numbers. Published unit tests check amounts, percentages, wrong units and incorrect answers. |
| BMP-3 | Fixed | 23bf6c3c6 | QuizQuestions marks each answer. QuizFeedback gives an answer-type hint. The assessment route tests withhold keys and explanations. Old conflicting totals show only the saved mark. |
| BMS-1 | Fixed | 8043a7728 | LessonRendererNavigation covers the saved final phase, skipped work, continuation and dashboard. |
| BMS-8 | Fixed | bdeac0ea1 | Question bank tests check the titles, published lessons, topics, and choices. Keep the practice bank off until the teacher approves it. |
| BMS-2 | Fixed | 110631ef7 | BaseReviewSession offers up to ten unseen terms after due terms. FlashcardPlayer and Study Hub tests passed. |
| BMS-3 | Fixed | d7fd3f8c3 | Curriculum tests cover published unit and lesson links. |
| BMS-7 | Fixed | 23bf6c3c6 | LessonRendererRecovery confirms one read save, manual retry, queued recovery and read-only preview. |
| BMP-30 | Fixed | 307140a3e, 81591e7bd | Note and peer question text uses theme colors. PeerCritiqueForm tests verify the text and background classes. |
| BMP-5 | Fixed | 110631ef7 | BaseReviewSession has a native Show answer button and rating buttons. Both flashcard and due review tests pass. |
| BMP-6 | Fixed | 110631ef7 | MatchingGame uses two flexible columns with pressed buttons. Keyboard correction and stable first render tests pass. |
| BMT-1 | Fixed | 848fa4fc2 | The dashboard, both gradebooks and practice links open the assigned student. The record links to standards and the teacher lesson. |
| BMT-4 | Fixed | 4fd2dac48 | Tests cover confirmation, cancellation, failure, assigned reactivation and preserved work. |
| BMT-5 | Fixed | a8ff289f7 | Single and bulk creation protect the request and require confirmation to close the login cards. |
| BMT-18 | Fixed | c5ebfbcc0 | Enter selects the requested topic. Separate buttons expand details and make practice due. The receipt reports affected students. |
| BMS-16 | Fixed | 23bf6c3c6, 8227de37e | ActivityRenderer treats incomplete work as a normal state and separates saved answers from progress failures. Tests cover retries. |
| BMP-26 | Fixed | c612e302c | The renderer event test shows missed fields and Try again. It avoids completion praise. The teacher still reviews independent work. |
| BMS-4 | Fixed | 538b11f23, 54988a069 | CourseHeader switches navigation by screen size and role. course-navigation.spec.ts checks five widths. |
| BMS-5 | Fixed | f00c98df5, 9ddf08fad | LessonRendererNavigation checks objectives once on phase 1 and no repeated summary in later phases. |
| BMP-27 | Fixed | cf8b32e84, 12abe0bf0 | The submission route refuses empty and unchanged work. A student can confirm partial work. The teacher judges quality. Pending work displays no final grade. |
| BMP-28 | Fixed | 307140a3e | NotebookOrganizer uses flexible columns and separate lines for names and amounts. Tests cover saved marks and corrections. |
| BMP-32 | Fixed | 23bf6c3c6 | Shared QuizQuestions keeps the selected option pressed at full opacity with a ring and a result icon. |
| BMS-12 | Fixed | 8043a7728 | LessonRendererNavigation verifies the unit anchor, position, and adjacent published lessons. |
| BMS-9 | Fixed | d7fd3f8c3 | Dashboard tests cover current action, one overall progress bar and unit disclosure. |
| BMP-13 | Fixed | c31d002be, a8de366c3 | ReviewedWorkbook tests exercise multiline answers, sheet navigation and numbered instructions. |
| BMP-17 | Fixed | 23bf6c3c6, c612e302c | Saved answers and submitted attempt counts return for the correct learner. The seed tests cover ten limited checks and skip drafts. |
| BMP-18 | Fixed | e7572a1e1, 6941d252f, 3fcf21d1f | Daniel approved teacher retests on 30 December. The teacher can give one more attempt on one submitted unit test part. The student starts with blank fields and can read earlier submissions. |
| BMP-12 | Fixed | 591b1ce41, e281f3f5d | The 1.4 and 1.7 sheets have 15 and eight checks. ReviewedWorkbook restores drafts and keeps failed checks editable. |
| BMP-9 | Fixed | c612e302c, 81591e7bd | The event form stacks fields on narrow screens. Ending balances use one column until the medium breakpoint. |
| BMS-17 | Fixed | 8043a7728 | The disabled button points to the action hint or required activity count. LessonRendererNavigation passed. |
| BMP-20 | Fixed | c612e302c, 81591e7bd | AccountingEquationEventActivity tests accept grouped amounts, identify missing choices, focus the first error and preserve answers on retry. |
| BMP-11 | Fixed | 307140a3e | NotebookOrganizer tests require Submit after the last drop and mark each missed placement. The balance hint is guided only. |
| BMS-39 | Fixed | 23bf6c3c6 | ComprehensionCheck and TieredAssessment title rows wrap and omit the mode badge. |
| BMS-15 | Fixed | 40118cf11, b79d66a79 | Callout renders through MarkdownRenderer with role note. |
| BMS-6 | Fixed | f00c98df5 | No PhaseGuidanceCard. Tests check the published task on Unit 1 and capstone phases. |
| BMS-13 | Partial | 6c91d9c4a | Guided practice names the objective. Keep the common workbook and partner reminders until the teacher reviews the repeated text. |
| BMS-11 | Fixed | 8043a7728 | Lesson route encodes the same-site lesson and phase in the sign-in return path. Login tests include unsafe paths. |
| BMS-10 | Fixed | d7fd3f8c3 | selectNextLesson uses the latest progress time and handles the last completion. Dashboard tests passed. |
| BMS-14 | Fixed | 6c91d9c4a | Partner and team discussions take place aloud. The project directions name the cells for written evidence. |
| BMP-14 | Fixed | c31d002be, 51f66cc21 | ReviewedWorkbook tests show public criteria, points and the selected attempt’s teacher feedback. |
| BMS-23 | Fixed | bdeac0ea1 | PracticeTestEngine tests start in one action and list only missed lessons for review. Teacher approval is still required. |
| BMP-24 | Fixed | 110631ef7, ea4d148ce | SpeedRoundGame waits for Start, shows both choices and pauses timing during feedback. Untimed play also passes. |
| BMP-19 | Open | No change | A scan of all 155 numeric prompts found five direct copies. Lesson 2.1 gives 3500 and 724. Lesson 2.2 gives 450. Lesson 2.3 gives 800 and 1750. Leave all five unchanged for this release. Daniel will decide later. In 5.5 the equal value is a coincidence. In 7.1 the student must classify the source. |
| BMS-18 | Fixed | c5ebfbcc0 | Dashboard and StudyHubHome both show DailyPracticeLink. Tests distinguish zero due from loading. |
| BMS-19 | Fixed | 110631ef7 | StudyHubHome tests pass the selected unit to four study modes and the due count. |
| BMS-22 | Fixed | 110631ef7, c5ebfbcc0, bdeac0ea1 | No ratings prompts a first card. Empty daily queue says no problems are due. PracticeTestEngine reports scores and missed lessons. |
| BMS-25 | Fixed | 110631ef7, c5ebfbcc0, ac5538695 | StudyHeader includes a return link and title. Tests cover study data and the practice menu. |
| BMS-26 | Fixed | 110631ef7 | ProgressDashboard tests count game answers separately from flashcard ratings, exclude old missing scores, and preserve real zeros. No streak placeholder or export card. |
| BMP-10 | Fixed | c5ebfbcc0, 883e33397 | AccountingEquationInput shows the result and calculation after submission. DailyPracticeSession waits for Continue to independent practice. |
| BMP-29 | Fixed | 8227de37e, 23bf6c3c6 | MultiActivityProgress and ActivityRenderer tests verify a separate progress retry after a failed phase update. They preserve the saved answers. |
| BMP-15 | Fixed | c340fdbd8, 2f9376574 | The form and mutation require a group for new reviews. The saved name appears in teacher evidence and on reload. Earlier reviews remain readable. |
| BMP-16 | Fixed | c340fdbd8, f7b3ec454 | ReflectionJournal uses each prompt as the field label. The test excludes unrelated character traits and preserves existing saved responses. |
| BMP-31 | Fixed | 591b1ce41, bdeac0ea1, 110631ef7, ea4d148ce | Both guided sheets mount ReviewedWorkbook. The old gray title in standalone SpreadsheetActivity is unused there. Practice tests, matching and timed choices use theme text and borders. |
| BMS-20 | Fixed | b7c4e477b | Capstone overview tests check student instructions and links to published weeks. |
| BMS-21 | Fixed | b7c4e477b | Overview and rubric pages no longer link obsolete PDFs. Overview test asserts no download links. |
| BMT-3 | Fixed | 848fa4fc2 | The dashboard puts pending work first. Tests cover class and name filters, account actions and reports. |
| BMT-2 | Fixed | 848fa4fc2 | The intervention labels distinguish no work, a week without activity, recent progress and completion. |
| BMT-31 | Fixed | 2923bb693, b7c4e477b | Completed lessons, pending attempts, standards and confirmed grades remain separate in all eight units and the capstone. |
| BMT-13 | Fixed | 97b9ab417 | The dialog lists pending work first. It shows numbered answers and excludes examples from the score. |
| BMT-16 | Fixed | 0691431ca, b301403df | Failed checks precede passed cells. Tests cover row order, criterion evidence, total-only warnings and one save action. |
| BMT-15 | Fixed | 0691431ca | The queue confirms the saved decision. Teachers can reopen, advance and record a missing defense. |
| BMT-17 | Fixed | 7ce16bc04, 976b8fce9 | Gradebook keys explain scores, review icons and missing defense. Both grids filter outstanding work. |
| BMT-6 | Fixed | a8ff289f7 | Account changes refresh the roster. Course and unit grids consume refreshed rows. |
| BMT-7 | Fixed | c9c56ef60 | Reset confirms the student, runs once and protects the copy and print card. |
| BMT-9 | Fixed | 40118cf11 | Published text, media, activity titles and phase preview links replace generic sections. |
| BMT-8 | Fixed | 40118cf11 | Plans show real objectives and phase times. The matching test compares all 101 teacher and student lessons. |
| BMT-11 | Fixed | f377874f3 | Class counts use distinct contributors. Tests cover repeated mistakes across activities, pending work and returned answers. |
| BMT-12 | Fixed | f377874f3 | Error summaries show question names, plain labels and assigned student links without a placeholder. |
| BMT-29 | Fixed | 40118cf11 | The lesson selector fits a narrow column. Controls stack below medium width and lesson text wraps. |
| BMT-28 | Fixed | c5ebfbcc0, 0c091690f | Practice cards can shrink. Topic and action rows wrap. Buttons support keyboard selection. |
| BMT-14 | Fixed | 97b9ab417 | The dialog announces loading and empty tabs. Keyboard dismissal returns focus. |
| BMT-10 | Fixed | 40118cf11, d64f8ab61 | One heading, valid destinations and unavailable controls until navigation is ready. |
| BMT-19 | Fixed | c5ebfbcc0 | Coverage counts problems practiced. UTC separates due today and overdue. Tests cover thresholds and failed loads. |
| BMT-20 | Fixed | c5ebfbcc0 | Review practice names topics, overdue reviews and restart actions. An empty class links to the dashboard. |
| BMT-21 | Fixed | 5d2b3f2ac | Named standards group by unit. Individual results start with the lowest mastery and collapse missing units. |
| BMT-22 | Fixed | 2e26b5d24, 15f2d1ee3 | Teachers see class and individual skills, pending links and the capstone policy. Weekly plans link prior skills without awarding mastery. |
| BMT-23 | Fixed | a8ff289f7 | Tests require a name, allow edited usernames and row removal, accept 100 and reject 101. |
| BMT-32 | Fixed | 848fa4fc2 | An empty dashboard offers create and import without filters. A deactivated account stays available to restore. |
| BMS-32 | Fixed | 9ddf08fad | ActivityRenderer tests verify neutral Required, one saved status, no false next-phase announcement, and short generated titles. |
| BMP-22 | Fixed | 81591e7bd, c340fdbd8, bec857b12, 9ddf08fad, f7b3ec454 | Removed the false retry and save text, internal mode tags, generic headers and character counts. |
| BMS-43 | Fixed | 9ddf08fad | LessonRendererNavigation checks the inline Lesson help button and labelled question field. |
| BMS-42 | Fixed | d7fd3f8c3, 4219f98bb | Home and curriculum each use one responsive list. Tests require one home link per unit and no overlay control. |
| BMP-33 | Fixed | 110631ef7 | BaseReviewSession shows an empty-queue message without an error icon. Tests distinguish a failed request. |
| BMS-41 | Fixed | 110631ef7 | Study modes now use links with padding around all text. StudyHubHome passed. |
| BMS-40 | Fixed | 4a3fc8a7c | Preface actions wrap and class-layout.spec.ts checks 390 and 1366 pixels. |
| BMP-21 | Fixed | 81591e7bd, bec857b12 | The guided event test checks blank placeholders, screen-reader-only updates and no empty equation check. Teacher feedback still renders. |
| BMP-25 | Fixed | c5ebfbcc0, 883e33397 | All three answer input test files pass. Each type supplies the expected answer with a reason or calculation. |
| BMS-34 | Fixed | 54988a069, ac5538695 | Tests verify lesson, capstone and glossary locations, singular and empty results, and dashboard and curriculum links on the missing page. |
| BMS-33 | Fixed | 7606ae519 | Skills uses the current dashboard unit unless a valid link selects another unit. SkillProgressView identifies no result, pending review, and memory estimate separately. |
| BMS-30 | Fixed | cacd92cd1, 585b441f9 | Footer tests cover four role states, teacher-only links, no empty Support section, and Curriculum. |
| BMS-31 | Fixed | 585b441f9 | Sign in form includes password help. The former help form redirects to sign-in. Login tests and error cases passed. |
| BMS-38 | Fixed | 110631ef7, ea4d148ce | MatchingGame uses seeded order. SpeedRoundGame shuffles after start. Both test files passed. |
| BMS-35 | Fixed | 585b441f9 | Settings tests check one copy of each account field and one signed-out prompt. Password tests retain role rules. |
| BMT-24 | Fixed | c9c56ef60 | Cards show the school, class and date. A blocked print window keeps the cards available and reports the error. |
| BMT-25 | Fixed | 3ffc44615 | Print styles preserve marks across 11 lessons, hide controls and retain lesson materials. |
| BMT-26 | Fixed | 945a1b64d | One main landmark, consistent heading styles and a Teacher dashboard link on both course guides. |
| BMT-27 | Fixed | 945a1b64d | Accuracy text and older feedback use theme colors. Tests cover visible numbers and a null legacy score. |
| BMT-35 | Fixed | 945a1b64d | The review link targets the attempt heading with keyboard focus instead of the whole column. |
| BMT-34 | Fixed | 10bf3a750 | Reproduced the render failure. The queue displays only returned versions. Tests cover loading, returned data and production denial. |
| BMP-23 | Related | bdeac0ea1 | PracticeTestEngine tests start the first question in one action. |
| BMP-4 | Related | 8227de37e | MultiActivityProgress waits for every required activity. A confirmed first answer shows the remaining count. |
| BMP-7 | Related | bdeac0ea1 | The practice bank test maps 112 separate prompts to the 56 published instructional lessons. PracticeTestSelection still enforces approval. |
| BMP-8 | Related | 4a3fc8a7c, ea4d148ce | Speed Round and quiz answer buttons wrap. Long choices use automatic height. |
| BMS-24 | Related | 110631ef7, ea4d148ce | Cross-reference only. Keyboard input tests cover flashcards, matching correction and Speed Round answer feedback. |
| BMT-30 | Related | 538b11f23, 54988a069 | Tailwind scans the shell source. The footer has no empty Support section. |
| BMT-33 | Related | 23bf6c3c6, 8227de37e | Teacher preview identifies itself, unlocks phase navigation and avoids student saves. |
