# Business Math interface and usability plan

Status: Planned. All tasks are open.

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

- [ ] Task: Define the assessment and phase contracts.
  - [ ] Resolve the two policy decisions in the specification with Daniel. Record the approved rules.
  - [ ] Trace the published lesson version, inputs, score, attempt limit, saved state and unlock rule for each required activity.
- [ ] Task: Test the published assessment paths.
  - [ ] Check 88 daily lessons and 13 weekly capstone lessons. Check 228 activity references against the earlier review of 215 references and 120 automatic checks. Use 40 minutes of required work per period. Allow five extra minutes. Verify each two-period workbook block.
  - [ ] Exercise all ten limited checks. Test the three 70% thresholds in Lesson 1.11 and the seven 80% thresholds in Units 2–8.
  - [ ] Test empty, partial, valid and malformed inputs, duplicate saves, lost connections, exhausted attempts and unauthorized recovery.
- [ ] Task: Repair guided work and scoring.
  - [ ] BMP-1, BMP-12 — Save, check, revise and submit the 1.4 and 1.7 balance sheets. Verify version updates and rollback with prior work.
  - [ ] BMP-2, BMP-3 — Accept equivalent answers. Restore part marks and safe hints. Check each explanation for premature answer disclosure.
  - [ ] BMP-26, BMP-20, BMP-11 — Check Lesson 1.1 event analysis. Accept valid commas. Explain missing fields. Require explicit organizer submission.
  - [ ] BMP-27 — Block unchanged and empty work on both sides. Apply the approved partial submission rule. Label work awaiting review.
- [ ] Task: Repair recovery and the next action.
  - [ ] BMP-18, BMP-17 — Restore answers and attempt counts. Retry without reloading. Exercise the approved recovery path after two failures.
  - [ ] BMS-7, BMS-16, BMP-29 — Stop repeated saves. Distinguish an incomplete phase from a failed write. Test a phase with two activities and a read-only preview.
  - [ ] BMS-1, BMS-17, BMS-10 — Explain each lock. Link to the next lesson or course finish. Resume the most recent eligible work.
- [ ] Task: Update assessment documentation and run Measure Doctor. Recheck one complete lesson with the keyboard.
- [ ] Task: Measure - User Manual Verification 'Submissions, scoring and progression' (Protocol in workflow.md)

## Phase 2 — Workbooks, grading and teacher reports

- [ ] Task: Define attempt ownership, review states, student feedback, class counts and the effect of a correction.
  - [ ] Reuse the existing defense record. Check which fields can appear before and after a teacher decision.
- [ ] Task: Test review and access with synthetic classes.
  - [ ] Cover missing, late, invalid and successful AI proposals. Test manual grading, criterion overrides, total-only decisions, corrections and retakes.
  - [ ] Test two teachers, a transferred student, an inactive account, an empty class and multiple submissions by one student.
- [ ] Task: Make each workbook decision clear.
  - [ ] BMP-13, BMP-14 — Add multiline explanations. Show safe rubric descriptions and points before submission. Show teacher feedback after review.
  - [ ] BMT-16, BMT-15 — Order cell evidence by row. Show one primary save action and a total-only warning. Confirm the result. Offer reopen, next and missing defense actions.
  - [ ] BMT-13, BMT-14 — Summarize submissions without internal fields. Test empty results, dialog focus, keyboard dismissal and focus return.
  - [ ] BMP-15, BMP-16 — Identify the group under review. Match reflection labels to the actual task.
- [ ] Task: Make class reports and account actions reliable.
  - [ ] BMT-31, BMT-17 — Show progress, pending work and final results across eight units and the capstone. Provide a compact gradebook key.
  - [ ] BMT-1, BMT-3, BMT-2, BMT-32 — Link student names. Put pending reviews first. Replace unsupported risk labels with facts. Provide an empty-class action.
  - [ ] BMT-11, BMT-12 — Count unique students per issue. Exclude work awaiting review from accuracy. Name the misconception and a real next action.
  - [ ] BMT-4, BMT-6, BMT-7 — Confirm deactivation and password reset. Support reactivation. Refresh related views after account changes.
  - [ ] BMT-5, BMT-23, BMT-24 — Validate roster names and rows. Protect one-time login cards against accidental dismissal. Correct print labels and report print failures.
- [ ] Task: Update review documentation and run Measure Doctor. Reconcile the queue, gradebook and student view after a retake.
- [ ] Task: Measure - User Manual Verification 'Workbooks, grading and teacher reports' (Protocol in workflow.md)

## Phase 3 — Curriculum, mastery and study

- [ ] Task: Connect approved lesson objectives to practice, independent evidence and review rules.
  - [ ] Verify the 56 skills and five required links against the existing graph. Preserve teacher introduction and approval requirements.
- [ ] Task: Test question alignment, class reporting and study sessions.
  - [ ] Check first use, no due work, overdue work, a failed load, a grade correction and a later independent success.
  - [ ] Verify that group work, drafts, preliminary grades and total-only decisions cannot establish mastery.
- [ ] Task: Repair question banks and skill reports.
  - [ ] BMS-8, BMP-19, BMS-23 — Correct titles for Units 1–4. Match Units 5–8 to depreciation, inventory and project costing, financing and integrated modeling. Remove answer cues and unnecessary setup screens.
  - [ ] Obtain approval for revised items. Keep misaligned practice unavailable until it passes the objective checks.
  - [ ] BMT-22, BMT-21, BMS-33 — Provide class and individual views with skill names, actionable results and capstone coverage. Separate standards from skill evidence.
  - [ ] BMT-18, BMT-19, BMT-20 — Preserve the selected topic for keyboard actions. Separate due today from overdue. Describe cards practiced accurately. Show failures and empty data.
- [ ] Task: Make study activities usable.
  - [ ] BMS-2, BMP-5, BMP-33 — Offer unseen glossary cards by unit. Support keyboard review. Show accurate caught-up messages.
  - [ ] BMP-6, BMP-24, BMS-38 — Keep the same items on first render. Support keyboard matching. Start timed work on request. Give feedback after each round.
  - [ ] BMS-18, BMP-10, BMP-25 — Link daily practice. Give consistent results for each input type, including guided accounting.
  - [ ] BMS-19, BMS-22, BMS-25, BMS-26 — Apply the unit filter to each mode. Provide a return route. Remove false praise and placeholder statistics.
- [ ] Task: Update curriculum and study documentation and run Measure Doctor. Check class and student totals against the same records.
- [ ] Task: Measure - User Manual Verification 'Curriculum, mastery and study' (Protocol in workflow.md)

## Phase 4 — Navigation, lessons and responsive layouts

- [ ] Task: Define role-specific routes, safe return paths, lesson content sources and layout limits.
  - [ ] Use approved student materials for capstone resources. Keep workbook transfers disabled.
- [ ] Task: Test signed-out, student, teacher and preview routes. Cover the first and last lessons, long content, missing pages and small screens.
- [ ] Task: Repair navigation and lesson presentation.
  - [ ] BMS-36, BMS-4, BMS-30, BMS-31, BMS-11 — Check shared styles in the built app. Restore visible links, phone navigation, role-specific footers, password help and same-site return after sign-in.
  - [ ] BMS-3, BMS-9, BMS-12, BMS-34 — Link units and lessons. Simplify the dashboard. Add lesson context, adjacent links, search locations and a useful missing-page action.
  - [ ] BMS-5, BMS-6, BMS-13, BMS-14, BMS-15 — Shorten guidance. Match each phase. Render formatted callouts. Provide a saved response field or a clear discussion instruction.
  - [ ] BMT-8, BMT-9, BMT-10 — Use actual lesson plans, activities and videos. Check teacher preview, headings, descriptions and adjacent lessons.
  - [ ] BMS-20, BMS-21 — Give students capstone instructions. Require sign-in for permitted reference documents. Test signed-out return and access by role.
- [ ] Task: Repair small-screen layouts.
  - [ ] BMS-37, BMP-28, BMP-9, BMS-39 — Wrap action text. Check sorted notes, equation choices, quiz badges and Speed Round at 390 pixels.
  - [ ] BMT-28, BMT-29 — Contain wide tables on teacher lesson and review pages. Keep actions reachable.
- [ ] Task: Update route and layout documentation and run Measure Doctor. Test navigation in a later unit and the capstone as a student.
- [ ] Task: Measure - User Manual Verification 'Navigation, lessons and responsive layouts' (Protocol in workflow.md)

## Phase 5 — Accessibility, consistency and classroom checks

- [ ] Task: Define focus order, spoken status, theme contrast, print output and local acceptance criteria.
  - [ ] List the original report gaps. Separate local checks from school, live provider and deployment checks.
- [ ] Task: Test the keyboard, screen reader, focus return, both themes, printed pages and browser reloads with synthetic data.
- [ ] Task: Resolve remaining accessibility and presentation issues.
  - [ ] BMP-30, BMP-31, BMT-27 — Check contrast for notes, critique prompts, answers, titles and teacher statuses. Provide text for color signals.
  - [ ] BMP-32, BMS-32, BMP-22, BMP-21 — Preserve selected options. Remove duplicate headings, internal labels, typing logs and false status announcements.
  - [ ] BMS-43, BMS-42, BMS-41, BMS-40 — Keep help and carousel controls clear of content. Check study card spacing and preface width.
  - [ ] BMS-35, BMT-25, BMT-26, BMT-35 — Remove repeated settings. Align teacher headings and print output. Preserve visible focus and spacing in the workbook panel.
  - [ ] BMT-34 — Restore the development component review page. Resolve the existing asynchronous result before displaying it. Keep the page unavailable in production. Preserve the current hash scope.
- [ ] Task: Verify the local classroom flow on a production build.
  - [ ] Repeat the phone and laptop checks. Add a tablet, zoom, touch, mouse dragging, keyboard-only use and assistive technology.
  - [ ] Exercise correct and incorrect group workbooks, spreadsheet evaluation, later tiered checks, student capstone, teacher dialogs, printed login cards and simulated tutor responses.
  - [ ] Rehearse submission, grading, correction, retake and live defense recording. Verify progress, skill evidence and due dates after a reload.
  - [ ] Reconcile the 101 findings and 21 classroom blockers. Record observed results, remaining gaps and the teacher decision.
  - [ ] Refer school timing, shared-address sign-in, live grading comparisons and deployed checks to the owners in the specification. Keep release status separate.
- [ ] Task: Update documentation and run Measure Doctor. Record the final automated checks and local acceptance evidence.
- [ ] Task: Measure - User Manual Verification 'Accessibility, consistency and classroom checks' (Protocol in workflow.md)
