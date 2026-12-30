# Business Math classroom acceptance

Daniel requested classroom readiness and direct OpenAI grading on 21 December 2026. Keep the [workbook requirements](./bm2-workbook-scope.md) and [verified course](./bm2-implementation-verification.md). Use the full school year. Semester 1 has 18 to 20 weeks and 88 school days of planned lessons. Each of the eight units has seven days of instruction, three project days and one test day. Semester 2 has about 15 weeks before graduation. The capstone takes 13 of those weeks. Check the timetable before a schedule change. Keep files inside the app.

## Full-year pacing

The [course goal](./bm2-goal.md) uses a school year. Use one period of 40 to 45 minutes for each day in Semester 1. Days 1 to 7 cover instruction. Days 8 to 10 cover the unit project. Day 11 is the individual test.

The previous published curriculum in the repository assigned the following time. The totals come from the phase estimates. They do not measure time in class.

| Unit | Days | Previous minutes | New required minutes |
| --- | --- | ---: | ---: |
| 1. Balance by Design | 1–11 | 770 | 440 |
| 2. Flow of Transactions | 12–22 | 525 | 440 |
| 3. Statements in Balance | 23–33 | 525 | 440 |
| 4. Payroll in Motion | 34–44 | 525 | 440 |
| 5. Assets That Age | 45–55 | 525 | 440 |
| 6. Inventory and Project Costing Intelligence | 56–66 | 525 | 440 |
| 7. Financing the Future | 67–77 | 525 | 440 |
| 8. Integrated Model Sprint | 78–88 | 525 | 440 |
| Semester 1 | 88 | 4,445 | 3,520 |

Unit 1 had five 80-minute lessons, two 85-minute lessons and four 50-minute lessons. Each other unit had ten 48-minute lessons and one 45-minute test. The optional five minutes per day bring the maximum to 495 minutes per unit and 3,960 minutes for Semester 1.

Plan 3 minutes to start, 6 to explain, 7 for guided work, 15 for individual work, 6 to check and 3 to reflect. Allow 5 minutes for the project brief. Allow 5 minutes to plan, 27 to work in the workbook and 3 to reflect. Use 2 minutes for test instructions, 35 for the test and 3 for review.

The previous capstone was one 72-minute lesson. The new capstone has 13 weekly entries. The working plan assumes five meetings per week. Allow one period for the brief and one for the workshop. Use separate periods for the draft and the revision. Save the draft before leaving. Use the last period for feedback and reflection. Move presentations into available class periods as teams finish. Confirm meeting frequency, enrollment and individual defense time before assigning the presentation slots. Keep the remaining time before graduation available for schedule changes and follow-up.

## Acceptance criteria

1. Save each attempt before grading. Send only relevant evidence to the selected provider. Reject invalid responses. Keep manual review available during an outage. Use simulated responses first. Request a replacement key by secure secret card and approval of the test cost before live use. Compare synthetic cases with teacher scores for all units and the capstone. Check privacy, latency, cost and scoring errors.
2. Restrict class results to the assigned teacher. Test transfers and inactive accounts. Show pending attempts. Support approval, individual criterion changes, a manual score, corrections and revisions. Record the observed defense separately from its plan.
3. Review the five required links and the evidence for 56 skills. Require event analysis in Lesson 1.1. Verify individual skills before enabling mastery. Record the introduction separately. Use eligible independent work after instruction. Require a teacher decision for graded workbooks. Exclude drafts, preliminary proposals, completion, aggregate grades and group results. Prevent duplicate credit.
4. Show students and teachers which skill needs work and why. Check prerequisite decisions, targeted practice, retention and spaced review. Verify a correction and a later independent success. Check keyboard access, school devices, timing and concurrent submissions.
5. Rehearse the data update and recovery on an isolated copy. Preserve previous evidence. Verify authentication, deployment and publication with the responsible release tracks. Check the deployed app as a student and teacher. Record manual acceptance and remaining limits.

## Workbook model settings

The server selects the provider with `BM2_WORKBOOK_PROVIDER`. Use `openai` for direct grading. Supply `OPENAI_API_KEY` through the runtime secret service. Set `BM2_OPENAI_GRADING_MODEL` to a model that supports [structured responses](https://developers.openai.com/api/docs/guides/structured-outputs). Leave the provider unset to retain the OpenRouter spreadsheet role. Use `manual` to disable model requests. The app never sends a failed request to another provider.

The server sends the assignment, locked values, rubric cells and their checks. It omits profile fields. Student explanations can still contain personal details. Use synthetic responses until the school has reviewed data handling. The direct request sets `store` to false. Test configuration, provider refusal, missing cells and the 15-second time limit before use.

## Local results on 21 December 2026

The locked checkout passed the root format, lint, type and build checks. The Business Math production build passed. The first full run passed 3,201 tests in 428 suites. The time estimates passed a separate run of 546 tests in 40 suites. A focused run passed 347 tests in 41 suites. That run included the separate capstone defense and the skill report for a final grade without criterion scores. Measure Doctor passed in the shared checkout.

The local Chrome tests used a copy of an earlier demo database. The first manual grade save returned a server error. The same test passed on retry. A later test passed on a fresh database copy. The cause of the first error is unknown. Repeat the grade save under class load before release.

1. The student saved a draft and submitted a journal. A repeated submission returned the same attempt.
2. The teacher entered 9 out of 10. The skill report showed a final grade without criterion scores. The teacher corrected the grade to full credit by criterion. The report showed that teacher instruction was still required. A student request to confirm instruction failed. The teacher selected the student and recorded instruction. A second confirmation added no record. The student then received the first independent check.
3. The student submitted the same answer twice. Both requests returned the same result. The server rejected a different answer for the same attempt. Both reports showed one result and the same review history.
4. The teacher opened the capstone in the review queue. The teacher recorded a live defense outcome and a comment. The student saw both after reloading. The defense has two outcomes, “Meets expectations” and “Try again.” Feedback has a 500-character limit. The observation does not change the workbook grade.

The local update ran twice. The 26 prior progress records, six submissions, three workbook attempts, 89 lesson versions and 460 phase versions remained unchanged. The new Lesson 1.1 added one lesson version and six phases. A local restore used a disposable in-memory copy. Database integrity checks passed. The restored rows in all three storage tables matched the original demo database. Production backup, recovery and release checks remain open.

## Teacher procedure for the classroom trial

1. Open **Skill progress** after you teach a skill. Select the unit. Select **Record instruction** for the lesson. Check the names of the students you taught. Exclude absentees. Select **Confirm instruction**. Use a separate confirmation after a make-up lesson.
2. The app checks the active class, the published lesson version and its guided activity. Confirmation does not give points. A student must also complete the guided phase and meet the individual task requirements. Students can submit work before you record attendance. Only independent checks after both confirmation and the current qualifying grade count toward mastery.
3. Open **Review pending workbooks**. Check the name, task and attempt number. Use **Next attempts** and **Previous attempts** to move between sets of 20. Open a specific attempt to see the submitted formulas, server checks and rubric.
   - Check **Assignment instructions** for the original task. If the saved instructions are missing, use the original assignment for manual review. The app cannot request a new proposal for this attempt.
   - Select **Check for preliminary grade** to read a saved result. This check costs nothing. It keeps your entries. **Retry preliminary grade** sends a new request. It can cost money.
4. Check each proposed score against the submitted work. Select **Approve** if every score is correct. Otherwise enter the criterion scores. Mark missing evidence. Select **Save grade**. You can enter scores during a model outage. To record only a total, select **Enter a total only**. Enter the score. Select **Save grade**. A total alone removes the criterion scores and gives no skill credit.
5. For a correction, open the attempt in the unit gradebook. Select **Correct grade**. Check the revision before saving. Each new submission needs a separate decision. The teacher can grade an older attempt without changing the latest attempt. A student can select **Revise workbook** while attempts remain. The default limit is three submissions.
6. For the capstone, check how the student changes an input and explains the effect on cash and risk. Record the outcome and feedback under **Live capstone defense**. The student must reload to see the feedback.
7. Use **Skill progress** to check the result after a later independent response. After an incorrect check, review the saved explanation with the student. The report shows the date and time of the next review. Reopen the unit at that time. The next independent question does not include the explanation. A change to the grade resets the eligible review history. A change to feedback alone keeps that history.
8. After a class transfer, confirm instruction in the new class. Use fresh individual work for the new class. The guided step stays complete for the same published lesson version. The new teacher cannot use earlier class grades or checks for mastery.

## Teacher time for the full year

The 26 December course requires 100 workbook decisions per student before any retakes. The check matched each workbook to one required activity in a lesson. The teacher makes the final decision on every attempt. A model can propose scores for 99 workbooks. The teacher scores the presentation record from direct observation.

| Course segment | First workbook attempts per student | Rubric criteria per student | Class decisions for 25 students |
| --- | ---: | ---: | ---: |
| Unit 1 | 9 | 31 | 225 |
| Unit 2 | 11 | 34 | 275 |
| Unit 3 | 11 | 36 | 275 |
| Unit 4 | 11 | 77 | 275 |
| Unit 5 | 11 | 74 | 275 |
| Unit 6 | 11 | 81 | 275 |
| Unit 7 | 11 | 100 | 275 |
| Unit 8 | 11 | 61 | 275 |
| Semester 1 | 86 | 494 | 2,150 |
| Capstone | 14 | 70 | 350 |
| Full year | 100 | 564 | 2,500 |

Lessons 1.1 and 1.2 have no graded workbook. The teacher checks the event explanation in Lesson 1.1 separately. Capstone Weeks 1 to 12 each have one workbook. Week 13 has a plan and a presentation record. Log the individual defense outcome separately. It does not add a third workbook.

### Time for teacher review

For 25 students, 30 seconds per workbook decision gives 20 hours 50 minutes. At 60 seconds, the same work takes 41 hours 40 minutes. Each additional class set of 25 attempts adds 25 minutes at the second rate. These examples exclude other teaching tasks, corrections and live presentations. No teacher has confirmed either rate.

Measure the time from opening an attempt to saving the decision. Include evidence checks, feedback and any score changes. Time different tasks separately. For example, a Unit 2 test has three criteria. Each Unit 7 project day has 15. Include the Week 13 presentation record in the trial. Record the number of approvals, overrides, manual grades and retakes. Use anonymous counts and elapsed time. Count each retake once. Add the time for corrections separately.

### Capacity after plan submission

Example only. Five teams of five students submit their plans. Each team uses 11 minutes for its pitch and three minutes for the model tour. Each student uses one minute to answer. Each team uses two minutes for critique and setup. Each presentation takes 21 minutes.

- A 40-minute period fits one complete presentation. Reserve five presentation periods and one shared writing period.
- A 45-minute period fits two complete presentations. Reserve three presentation periods and one shared writing period.
- With a 40-minute period, a 20-minute presentation would allow two teams. Shorten the pitch to 10 minutes in this example. Keep every individual answer, the tour and the critique.

These counts start after students submit their plans. They exclude preparation. Each student must observe another team. Keep the [writing period after the defense](#week-13-presentation-schedule-and-workbook-corrections). Confirm the actual enrollment, team sizes, meeting dates and individual answer time before assigning slots.

## Classroom rehearsal

This earlier rehearsal used 87 workbooks. Use the [full-year counts](#teacher-time-for-the-full-year) for scheduling.

The local tests used 25 synthetic students. This is a test size. The actual class size still needs confirmation.

- The first test found that a teacher could not open a pending attempt beyond the first 20. The new queue passed direct access to a later attempt, forward and backward navigation and repeated grade saves.
- All 25 students saved drafts and submitted work concurrently. The server accepted identical retries without duplicate attempts. The teacher confirmed one lesson for all 25 students twice. The database contained 25 instruction records. No student received practice credit for attendance.
- The backend test ran the 87 graded workbook activities for all 25 students. It saved 2,175 first submissions and one retake. The eight unit gradebooks and the capstone showed the expected number of graded activities for every student. The gradebook used the later attempt after the teacher corrected the earlier one. The database retained four prior workbook responses unchanged. A separate restore reproduced all original storage rows.
- This test used the application server functions and scripted teacher decisions. It did not simulate 25 signed-in browsers or measure human grading time. At 30 seconds per decision, 2,175 reviews would require about 18 hours over the course. At 60 seconds, they would require about 36 hours. These estimates exclude revisions, oral defenses and event explanations.
- Both Chrome tests passed with model calls disabled. The student moved from a cell to the formula bar with F2 and returned with Enter. The student used the keyboard to choose and submit a skill answer. Component tests also checked locked cells, text selection and focus after **Fill down**. Test assistive technology with school devices before release.
- All 56 published skills had distinct guided and individual activities. The generator checks found four distinct choices for each tested question. These checks do not establish curriculum accuracy. The teacher must review the questions and answer keys.
- The integration run passed 684 tests in 74 suites. The focused run passed 89 tests in 10 suites. It covered 512 of 515 lines in the six measured files. Root checks, the app type check, the production build and Measure Doctor passed.

## Classroom decisions

- Keep skill practice off until the teacher approves the skill mappings, five prerequisite links and review questions. Set `BM2_SKILL_REVIEWS=enabled` only for the approved runtime. The proposed rule permits the next exercise after one correct independent check on each prerequisite. The shared scheduler checks the latest three reviews and retention for mastery. The reports use the current grade. A corrected decision excludes checks from before the correction. Verify a full review cycle on school devices.
- Follow the [full-year goal](./bm2-goal.md). Each period lasts 40 to 45 minutes. Plan 40 required minutes. Use up to five additional minutes to check work or answer questions. Keep one lesson per day in Semester 1. Keep weekly milestones in Semester 2.
- [Two groups of 25](#shared-address-sign-in-on-26-december-2026) signed in from the same local address. A successful check releases its own place. Failed and unfinished checks count toward the limit of five per address in 15 minutes. Repeat the check with a full class on the school network. Keep this protection until the [authentication migration](../bm2-convex-auth-v2_20261114/spec.md) passes verification.
- Verify assistive technology, teacher review time and concurrent use on school devices. Check each role on the deployed application. Obtain the required curriculum and release approvals.

## Grading comparison

Run `node --import tsx scripts/check-workbook-grading.ts` in `apps/bus-math-v2` for the offline check. The 27 cases cover complete, incorrect and incomplete work for each unit assessment and the capstone. The 234 draft criterion scores need independent teacher review. Case numbers start at 1. The live offset starts at 0.

1. Ask a teacher to score the three Unit 1 cases independently. Use the offline teacher review sheet. Record points and missing evidence for all 12 criteria. Use **Show scores** and **Select scores**. Copy only the anonymous scores. The sheet does not save entries.
2. Supply the scores as JSON on standard input. Run `node --import tsx scripts/check-workbook-grading.ts --check-scores --limit 3`. The checker requires one record per requested case. Each record has a `caseNumber` and a `criteria` list. Each item has an `id`, `points` and `missingEvidence`. This step makes no model requests.
3. Confirm the model, current rates and spending limit with Daniel. Request a new key by secure secret card. Use only synthetic work. With explicit spending approval, supply the same scores on standard input. For the proposed trial, replace `--check-scores` with `--live`. Append `--budget-cents N` after all other arguments. Use the approved remaining amount in whole US cents. See the [budget check](#grading-trial-budget-on-27-december-2026). The script validates the selected cases before it sends the first request. It keeps teacher scores out of the request.
4. Check elapsed time, differences by criterion and missing evidence. Check input, cached input, cache writes, output and reasoning token counts. Use the selected model rates to check cost. Count reasoning tokens as part of output. The script stops on a difference, missing usage or a missing proposal. Check charges before a retry. The case limit controls the number of requests. It does not enforce a spending limit.
5. Review each difference with the teacher. After approval, use `--offset 3` and a new limit to start at case 4. Complete all eight units and the capstone. No live comparison or production release has run for these changes.

## Built Worker checks

The first local test with a simulated OpenAI service found a request failure. The Worker rejected the redirect setting before it sent the request. The server now uses manual redirect handling and rejects redirect responses. The tests ran the production bundle with a matching local Convex backend on a database copy. The simulator blocked external requests.

Both Chrome tests passed with manual grading. Both passed with simulated proposals after the fix. The teacher approved a proposal and replaced another one. The tests checked a correction, teacher confirmation of instruction, independent practice and the recorded capstone defense. Three model requests reached the simulator. The repeated submission did not cause another request.

Both tests also passed when the simulator returned HTTP 307 for each of the three requests. The Worker did not contact the redirect destination. The teacher could still grade the saved attempt. The queue shows the wait time before a retry. It also warns the teacher that another request can incur a charge. When the teacher saves a total only, the correction form clears the previous criterion scores.

The offline scoring sheet passed checks at widths of 390 and 1,280 pixels. The checker accepted simulated teacher marks for the three Unit 1 cases and for all 27 cases. These tests verify the scoring process. They do not measure agreement with a teacher.

After the redirect change, 475 tests passed in 49 suites. The focused run passed 78 tests in six suites. It covered 295 of 310 lines across the five measured files. The root format, lint, type and build checks passed. The Business Math type check and production build passed.

## Transfers, skill reviews and retakes

The transfer test found that a completed guided step could prevent a student from practicing after a transfer. The app keeps the completion time for the current lesson version. The new enrollment limits apply to the independent work, instruction and review evidence. A separate test found that a second teacher could see a different review date. Teachers now use the same schedule for the period of shared enrollment. The tests checked both changes with synthetic class records.

The skill test used a simulated clock and the application handlers for Lesson 2.1. The student missed checks 1 and 5. Three correct checks after each miss restored mastery. The test checked the due time, retention, repeated submissions and both reports. A grade correction removed the earlier checks from the current result. All eight records remained intact. These tests do not establish how well students retain the skill over time.

Two Chrome tests passed in manual mode. Both passed again with simulated OpenAI grading. The student used the keyboard to submit an incorrect check. The explanation received focus and remained available after reload. The teacher entered, canceled and saved a correction. The student opened a revision and pressed Enter twice without submitting it. The student then changed a formula and submitted attempt 2. Both reports showed a pending review without skill credit. The original grade and both formulas remained available. The simulator received four requests including the retake.

The regression run passed 855 tests in 80 suites. The focused run passed 57 tests in five suites. It covered 513 of 529 lines in five files. The root format, lint, type and build checks passed. The Business Math type check and production build passed. The tests used the existing Vitest fixtures and an isolated local Convex backend. Check assistive technology, network sign-in and a review across real school days before release.

## Capstone defense in the gradebook on 23 December 2026

Use the capstone gradebook to find students who still need a live defense. **Not recorded** means the current attempt has no recorded defense. **Try again** means the student needs another defense. **Meets expectations** applies only to that attempt. Open the attempt to read or correct the feedback.

The gradebook shows the workbook score separately. It omits the teacher's comments from the class view. It checks the student, activity, attempt number, submission and time before showing the outcome. A new submission needs its own defense.

Both Chrome tests passed on a local copy of the demo database with manual grading. The teacher recorded **Try again** and saved the grade. Changing the outcome to **Meets expectations** kept the grade. The student submitted a revision. The gradebook showed a pending review and **Not recorded**. The student could still read the earlier feedback on the first attempt.

All 3,258 Business Math tests and 3,952 shared package tests passed in the isolated copy. The separate test with simulated grading proposals also passed both Chrome checks. The focused run passed 208 tests in 19 files. It covered 621 of 717 lines in the four measured files. The 25-student rehearsal stopped before the defense checks. The earlier 2,176 submissions tested workbook grading. They do not verify defense tracking for a full class.

## Guided sheets, review questions and class defense on 26 December 2026

### Student work

Use version 4 of Lessons 1.4, 1.7 and 1.11 for the next publication rehearsal.
Keep earlier versions for students with saved work.
In Lessons 1.4 and 1.7, select **Save draft** to keep an incomplete balance sheet.
Select **Check my work** to check the account codes and formulas.
The server verifies the locked ledger. It changes inputs to check formula links.
Students can correct the listed cells and repeat the check.
The guided check does not award skill mastery or replace the teacher decision on independent work.
In Lesson 1.7, discuss the explanation in B21. The check requires an entry. It does not judge that explanation.

Lesson 1.11 uses choices for ten classification and vocabulary prompts.
The numerical checker accepts amounts such as `$1,750` and rejects malformed grouping.
A local check covered 155 numerical responses and 53 choices across 116 quizzes.

The seed rehearsal used the previous course at commit `41cfd53a7` and the current seed handler with an in-memory database.
Only the three listed lesson versions changed. Two successive updates kept all 217 earlier activity configurations, 460 progress records and 215 synthetic submissions.
Restoring the earlier snapshot returned the lesson version count from 92 to 89.
Repeat this check with the deployment database copy before publication.

### Skill review

The payroll questions now distinguish commission, gross pay, deductions and net pay.
The job cost questions distinguish machine hours from labor hours.
The loan questions use different amounts for principal and interest.
The Lesson 8.7 graph description now matches the dashboard. The student uses margins, downside net income and one risk to explain the decision.
The updated offline teacher sheet contains 168 examples for 56 skills. Ten examples changed.
Obtain teacher approval for the questions, evidence mappings and five prerequisite links before enabling skill practice.

### Capstone class rehearsal

The local test used the published capstone, server handlers, an in-memory database and a simulated browser.
It submitted two attempts for each of 25 synthetic students. Each queue showed 20 students on the first page and five on the second.
It checked duplicate submissions, mixed outcomes, 13 defense corrections, retakes and late corrections to the first attempt.
The gradebook showed the expected scores and defense labels in 175 row checks across seven stages.
Each student retained both attempts, formulas and feedback. The class view omitted private comments.
This check did not cover live storage, simultaneous browser sessions, assistive devices or the school network.

All 3,291 Business Math tests passed in 431 files. The shared package suite passed.
The focused run passed 111 tests and covered 584 of 665 lines in the measured files.
The root format, lint, type, build and Measure Doctor checks passed with locked dependencies.
The local Business Math production build passed. No live model requests or production changes occurred.

## Empty workbook checks

Commit `cf8b32e84` checks each graded workbook against the assigned starter.
The student must enter a value in an editable cell. Zero counts as a value.
Locked balances, unchanged examples and spaces do not count.
Students can save incomplete drafts. The server checks entries before recording an attempt or requesting a grade.
The workbook shows the current review status without a second completion message.

The tests checked all 87 graded starters and their completed examples.
All 27 synthetic grading cases still qualify for the comparison. They cover 234 criteria.
The focused regression run passed 179 tests in seven files.
The initial coverage check passed 34 tests and covered 221 of 259 lines across three files.
The policy for partially completed work still needs a teacher decision.

## Quiz feedback and progress recovery on 26 December 2026

Commit `23bf6c3c6` covers the following local changes.
The checks used the published seed plan and synthetic student work.
The plan has 89 lesson records. It contains 116 quizzes with 208 questions.
The scoring check used all possible numbers of correct answers for each quiz.
All 324 cases matched the question marks, score and passing threshold.
Lesson 1.11 has three checks at 70%. Units 2 through 8 have seven checks at 80%.
Each of these ten checks allows two attempts.

### Saved quiz work

The server returns the student's responses and marks for the published questions.
It omits answer keys, solution text and extra response fields.
Students can correct missed answers on the next permitted attempt.
The app keeps correct responses. It shows the saved attempt number and result after a reload.
A delayed duplicate request keeps its original receipt. The student sees the latest saved answers.
The database test checked all ten limited quizzes with two student identities, drafts, a duplicate request and an attempted third submission.
The test preserved the two saved attempts. It did not grant another attempt or a pass after exhaustion.

### Lesson progress

A student can retry a failed progress update without sending the saved activity again.
A student can also update progress after reopening a passed quiz.
The server checks each required activity before it unlocks the next phase.
If work remains, the app tells the student to finish it.
A failed automatic reading update waits for a manual retry.
A queued retry keeps the original request key and elapsed time.
Teachers and administrators can preview each phase without recording student progress.
The workbook preview displays the starter data in a read-only grid.

### Local verification

The full Business Math run passed 3,323 tests across 432 files.
The final focused run passed 181 tests in 15 files. It included the additional recovery test.
The focused tests covered 137 of 138 changed executable lines.
The shared package suite passed with two workers after two timeouts in the first run.
Formatting, lint, type checks, the package build and the local Business Math production build passed.
The documentation generator and Measure Doctor passed in the isolated checkout.
The route list matched after removal of checkout paths. No generated files changed in the main workspace.
No live grading, curriculum publication or deployment occurred.

### Limits

These checks cover the quiz portions of BMP-3, BMP-17 and BMP-18.
Check other activity types separately. Obtain Daniel's decision before changing the two-attempt rule.
The phase checks cover BMS-7, BMS-16 and the retry action in BMP-29.
The server can still receive a progress request before every required activity has a submission.
Test the peer critique in Lesson 1.8 on a production build. Verify the preview with a teacher account.
Keep the [interface plan](../bm2-ui-ux-remediation_20261223/plan.md) open for its acceptance checks.

## Teacher review and class results on 26 December 2026

### Grade decisions

Commit `0691431ca` keeps each score next to its criterion and the submitted cells.
The teacher can inspect formulas, calculation results and blank cells.
Failed checks appear first. The teacher can expand the rest of the workbook.
The form offers **Approve** for an unchanged preliminary grade.
An edit or manual decision changes the action to **Save grade**.
**Enter a total only** warns the teacher that this decision removes criterion scores.
A total alone cannot establish mastery.

The queue confirms the student, attempt number and saved score.
**Review saved grade** returns to the correction control.
**Live capstone defense** goes to the defense for that attempt.
Select **Next workbook** to leave the saved decision.
A request for another preliminary grade includes a cost warning.
The retry test simulated a stalled request. The teacher could still grade the saved work.

### Unit results

Commit `2923bb693` checks the active roster on each read.
The dashboard and gradebook load groups of five students.
The query counts a lesson only when the student has completed every phase in the current published version.
It lists pending workbook attempts and final assessment scores separately.
Each score uses the latest submitted attempt. An earlier correction cannot replace a retake.
The standard average is separate from individual skill evidence.
**Skill progress** opens that student's report for the selected unit.
The capstone has a defense record and no separate skill unit.

### Local class check

The old local database did not have the demo administrator required by the seed.
The check used a new local Convex database, demo accounts and the current published curriculum.
The app created 25 synthetic student accounts with the bulk roster function.
The fixture supplied 11,500 completed phase records for the 25 students.
The workbook validator checked 1,016 target cells in each set of 87 workbook examples.
The test saved 2,175 workbook attempts with the submission mutation.
It recorded a total of zero for each of the first student's 87 workbooks.
The remaining 2,088 attempts had no teacher decision.

- All 225 unit cells matched the expected lesson counts, pending attempts and scores.
- The nine unit gradebooks matched all 2,175 workbook results.
- The teacher dashboard showed 460 completed phases for each of the 25 students.
- The student and teacher views agreed on all 1,400 skill results.
  The results included 54 total-only decisions, 1,296 pending reviews and 50 skills without evidence.
  No skill received mastery, a retention value or a due date.
- In Lesson 2.1, full criterion credit still required teacher instruction.
  A duplicate correction kept the same revision. A total-only correction removed criterion credit from both reports.

The local class check used server functions. It did not simulate 25 simultaneous browsers.
A sixth sign-in from the same address returned HTTP 429 again. The authentication track must verify access on the school network.

### Verification

The Business Math test suite passed 3,336 tests in 432 files.
The focused suite passed 172 tests in 14 files. It covered 92.17% of lines in the measured files.
The shared package tests, formatting, lint, type checks, package build and Business Math production build passed.
Measure Doctor passed after documentation generation.
The browser test ran the built Worker with external requests blocked.
Both Chrome tests passed with manual grading. Both passed again with four simulated OpenAI responses.
The teacher approved a proposal and replaced another with a manual grade.
The tests verified a saved workbook, a repeated request, a student grade display and a link to the correct skill report.
At 390 pixels the teacher used the keyboard to save the capstone grade.
The test verified focus on the confirmation, the defense form and the correction control.
It also verified the defense correction and the student's next attempt.
The teacher preview opened the guided and independent workbooks in Lesson 1.4.
The cells were read-only. The browser sent no student progress or workbook requests.
The peer critique in Lesson 1.8 and the administrator preview still need a browser check.
The browser test used a synthetic teacher account. No paid provider call, school deployment or curriculum release occurred.
The teacher must still approve the skill mappings and trial the review workload.

### Publication and recovery

The rehearsal used a separate copy of the local synthetic database.
The snapshot contained the full class and earlier local browser attempts.
The current curriculum ran twice. Each run returned 89 lessons.
After each run, the test compared the full records with the initial snapshot.
It then started a new local Convex process from the saved snapshot and repeated the comparison.

| Records | Count | Result after each update and restore |
| --- | ---: | --- |
| Student progress | 11,529 | Unchanged |
| Activity submissions | 2,183 | Unchanged |
| Workbook attempts | 2,180 | Unchanged |
| Lesson versions | 89 | Unchanged |
| Phase versions | 460 | Unchanged |

The snapshot passed the database integrity check.
The first full-table read failed. The comparison used smaller pages for all five tables.
This rehearsal verified a repeat publication and a restore of the same course version.
It did not verify an upgrade from the current school deployment.
Repeat the update and restore with an approved copy of that deployment before release.

## Unit practice tests on 26 December 2026

Commit `bdeac0ea1` covers the local checks for BMS-8 and BMS-23.
The previous bank had three questions in each unit. Units 5 to 8 covered different subjects.
The draft bank has two questions for each of the first seven lessons in every unit.
Project work, unit assessments and the capstone keep their existing requirements.

The practice pages use the same published titles and lesson links as the student dashboard.
The test draws one question per selected lesson before it adds more questions when the count permits.
It identifies the selected answer and the correct answer. The result links to each missed lesson.
The app saves the result and the study session together. It reports an unconfirmed save.
The study result gives no grade, completion credit or skill evidence.

The isolated checkout passed 158 tests in 17 suites.
The checks covered 56 lesson links, 112 distinct prompts and four distinct options per question.
No prompt matched a published activity prompt exactly. Teachers must still check the content.
Formatting, lint, type checks, builds and Measure Doctor passed.
The first local lesson seed failed. A repeat after the build succeeded.

Both Chrome tests passed on the built Worker with a disposable local database.
At 390 pixels, the student opened Unit 5, selected Lesson 5.3 and answered one question incorrectly.
The page showed both choices without horizontal overflow. The review link opened the depreciation lesson.
After a reload, the history showed zero correct answers out of one.
The database held one matching session and one test result for that student.
The test also covered workbook submission and a manual teacher grade.

Keep `BM2_PRACTICE_TESTS` unset until the teacher approves the draft questions.
For an isolated rehearsal, set it to `enabled` on the local Worker.
Run the student and teacher browser test with `BM2_E2E_PRACTICE_TESTS=1`.
This switch does not enable skill reviews. BMP-19 covers graded activity text separately.
No school deployment or live grading ran in this check.

## Glossary study on 26 December 2026

Commit `110631ef7` covers BMS-2, BMP-5, BMP-6, BMP-24, BMP-33 and BMS-19 locally.
It also covers the glossary and game screens in BMS-22, BMS-25 and BMS-26.

The previous queue required a due term before a student could start.
The scheduler also recorded a missed answer before the first rating.
The review now uses due terms first. If none are due, it selects up to ten unseen unit terms.
The list stays fixed during the session. A stale rating cannot advance the same schedule twice.
The final rating and the session summary save together.
Study progress reports game accuracy and flashcard self-ratings separately for the latest ten sessions.
These results cannot change a course grade or provide skill evidence.

The glossary contains 88 English and Chinese entries. It retains all 30 original identifiers.
Units 1 to 8 have 11, 17, 18, 12, 10, 15, 14 and 16 terms respectively.
Some terms occur in more than one unit. Six older entries remain in the general glossary only.
Review the new terms and translations with the teacher before release.

The isolated checkout passed 133 tests in 18 suites. Line coverage was 83.96% across the measured files.
Formatting, lint, type checks, builds and Measure Doctor passed.
Both Chrome tests passed on the built Worker with a disposable local database.
Set `BM2_E2E_GLOSSARY=1` for the local student and teacher browser test.

- At 390 pixels, a new student selected Unit 4. All four mode links kept the selection.
- The student used the keyboard to rate ten new terms in Flashcards and two more in Due review.
- After a reload, the student had no due terms. Gross Pay returned after the first review interval.
  The second rating occurred 63.2 seconds after the first. A reload confirmed the new schedule.
- The student matched six pairs and missed three timed questions. The report showed six correct answers in nine attempts.
  Before the repeat review, the report showed 11 recalled terms in 12 ratings.
- Five sessions, 12 schedules and 13 ratings matched the database. The scheduler recorded 13 repetitions.

The test used one synthetic student and the local clock.
Check the browser console for BMS-38 and test a screen reader and reviews across school days.
The study data export link is absent from the hub. The existing study history route remains available.
The workbook still has no file transfer controls. Daily Practice and school acceptance remain separate checks.

## Daily Practice on 26 December 2026

Commit `c5ebfbcc0` covers the Daily Practice screens in BMS-18, BMS-22, BMS-25, BMP-10 and BMP-25.
The teacher checks cover BMT-18, BMT-19, BMT-20 and BMT-28.

The dashboard and Study Hub show how many available problems are due.
The teacher can assign normal balances and account classification to the selected class.
The first assignment skips students who already have a schedule for that topic.
The teacher can also make an existing topic due without deleting prior reviews.
The teacher report counts missed answers and overdue reviews separately.
The report uses midnight in Coordinated Universal Time as the start of the day.

The server checks the due time, current problem and complete answer set.
It calculates the result and records the original due time.
A retry after a lost response uses the same submission identifier.
Practice affects the review schedule only. It gives no grade or skill credit.
The accounting equation pilot remains unpublished. Simulated tests checked its guided feedback.

The isolated checkout passed 253 tests in 32 suites.
Line coverage was 87.55% across the measured files. Tests covered 262 of 272 changed executable lines.
Formatting, lint, type checks, builds and Measure Doctor passed.
Both Chrome tests passed on the built Worker with a disposable local database.
Set `BM2_E2E_DAILY=1` for the local student and teacher browser test.

- At 390 pixels, the teacher assigned both topics. A repeated assignment added zero students.
- The student saw two problems. The first answer set scored 11 of 12. The second was correct.
- The teacher used the keyboard to make normal balances due again. The dialog kept the selected topic.
- The student answered the next problem correctly. The due count returned to zero.
- The database contained one missed review followed by two correct reviews for this student.
  Both schedules matched the review counts. All seven Unit 1 skill results stayed unchanged.

Verify assistive technology, class use across school days and the deployed experience before acceptance.

## Lesson navigation on 26 December 2026

Commits `d7fd3f8c3` and `8043a7728` cover BMS-1, BMS-3, BMS-9 to BMS-12 and BMS-17 locally.
They also cover the curriculum page in BMS-42. Check other carousels separately.

The curriculum lists 88 lessons and the capstone in course order.
The dashboard opens the unit with the most recent unfinished work.
If no lesson is in progress, it starts after the latest completed lesson.
If no new lesson follows, it returns to the first remaining lesson.
The lesson page reads fresh progress each time it opens.
The previous browser cache could show the first student's progress to a second student for one minute.
The automated test switched students on the same lesson and confirmed separate results.

The final phase prepares a suggestion and waits for confirmation of all phase saves.
The student can then resume other work or go to the dashboard.
The next lesson in course order has a separate link when it differs from the suggestion.
Opening a completed lesson without a phase number starts review at phase 1.
The server still checks phase access. These navigation changes give no grade or skill credit.

The isolated checkout passed 177 tests in 21 suites. Line coverage was 91.71% across the measured files.
Tests covered 132 of 137 changed executable lines. Formatting, lint, type checks, builds and Measure Doctor passed.
Both Chrome tests passed on the built Worker. Set `BM2_E2E_NAVIGATION=1` for the local browser test.

- At 375 pixels, Chrome counted 89 distinct lesson links. The student selected Lesson 1.3 with the keyboard.
- Sign-in kept the lesson and phase. The unit link opened the correct dashboard row and moved focus to its heading.
- The teacher reviewed the Lesson 2.1 workbook. The dashboard selected this newer lesson ahead of Lesson 1.3.
- The student completed the assessment. The test waited for the phase save to enable the next button.
  The reflection showed lesson completion without a manual reload. The student could resume Lesson 1.3 or open Lesson 2.2.
- The dashboard showed one completed lesson. Review opened at the hook.
  The database contained one saved phase for Lesson 1.3 and six distinct completed phases for Lesson 2.1.

Two local curriculum loads failed with a server error during the build. The same load passed after the build.
The disposable database contained 89 published versions and 460 phases. The cause of the earlier errors is unconfirmed.
Run publication separately from builds in the next rehearsal. Verify the school deployment and assistive technology before acceptance.

## Teacher access on 26 December 2026

The [interface plan](../bm2-ui-ux-remediation_20261223/plan.md) lists each of the 101 report identifiers once.
These local checks cover part of the plan. They do not close a phase.

- BMT-1 and BMT-2. Commit `848fa4fc2` links the roster and reports to the student record.
  Teachers can open the lesson plan and skill reports from that record.
  Show saved activity and completed phases. An untouched phase does not count as activity.
  A student who completed 459 of 460 phases still has work to do.
- BMT-3 and BMT-32. The dashboard shows the number of pending workbooks for all assigned students.
  The class and name filters change the roster. They do not change the total for the review queue.
  A teacher with no students sees one message and the account controls.
- BMT-5, BMT-6 and BMT-23. Commit `a8ff289f7` keeps login cards visible until the teacher confirms closure.
  The roster updates after an account change. The forms and the server reject blank names.
  The teacher can edit or remove a row before creating up to 100 accounts.
- BMT-4. Commit `4fd2dac48` requires confirmation before deactivation.
  An assigned teacher can restore a student from the dashboard. The student keeps the same record.
  A disabled sign-in alone does not authorize reactivation.

### Local verification

- The first 546 tests passed in 64 suites. The expanded set passed 617 tests in 71 suites.
  Tests covered 87.23% of the measured lines in the expanded set.
  The restoration tests covered all 69 changed executable lines in the measured files.
- A simulated class had 2,175 pending workbook attempts. The tests counted each attempt once.
  They counted a student in two classes once. They excluded work from before a transfer.
- Chrome used the built Worker and a temporary local database. The browser tests used synthetic accounts.
  At a width of 390 pixels, the teacher created one account and a batch of 24.
  The form rejected 101 names. The teacher removed one row from a batch of 25 before submission.
  Escape kept the login cards visible. The teacher kept the sheet open, then confirmed closure.
  The new students appeared without a manual reload.
- The teacher opened the student record. The test checked links to the lesson plan and both skill reports.
  A grade of 9 out of 10 reduced the pending count by one. Both gradebooks linked to the same student.
- The keyboard test checked Escape and Cancel. Neither action sent a change.
  The teacher confirmed deactivation. The student left the active roster.
  The teacher restored the account. The record link, phase count and grade stayed the same.
- After restoration, the local class had 31 students in seven query groups.
  The database, dashboard and review queue each showed four pending workbooks.
  The test did not use 31 simultaneous sign-ins.
- Formatting, lint, type checks, builds and Measure Doctor passed in the isolated checkout.

Keep password reset confirmation (BMT-7), print labels (BMT-24) and the class skill summary (BMT-22) open.
Verify the school network, assistive technology and simultaneous use before release.
These checks used manual grading. They made no paid model calls.

## Class skill reports and account cards on 26 December 2026

- BMT-7 and BMT-24. Commit `c9c56ef60` requires confirmation before a password reset.
  The teacher can copy a password or print the login card.
  Each card shows the school, the assigned class and the local date.
  The server tells the browser to discard the reset response. Do not log reset details.
- BMT-22. Commit `2e26b5d24` opens **Skills** with all assigned students.
  The report separates revision from pending teacher review. Select a name to see the individual skill.
  A workbook link opens its pending attempt. Other review links lead to the lesson cell in the unit gradebook.
  The competency report groups results by course standard. The capstone has no separate skill nodes.
- Each query checks the active class assignment. Each group contains at most five students.
  A change in enrollment or lesson version between groups stops the report.
  A total without criterion scores gives no skill credit. Recording instruction gives no credit.

### Local class checks

The isolated test set passed 639 tests in 72 suites. Measured line coverage was 84.85%.
Tests covered 104 of 111 changed executable lines in the measured files.
The app build, formatting, lint, type checks, package builds and Measure Doctor passed.

- Chrome tested the built Worker with external requests blocked. All accounts were synthetic.
  The browser exercised one student and one teacher at a time.
  Escape and Cancel left the password unchanged. Confirmation sent one request.
  The card stayed visible until the teacher confirmed closure.
  Automated tests used simulated printing and clipboard access.
- The first class check counted a footer heading. The corrected check counted seven headings in the Unit 2 report.
  At a width of 390 pixels the teacher opened the pending workbook from that report.
  A total of 9 out of 10 gave no skill credit. The teacher recorded zero points on the criteria.
  The student's name appeared under Lesson 2.1. The teacher opened the individual report from that name.
  After the teacher corrected the criteria to full marks, the name left the revision list.
- Only the temporary Worker simulated enabled skill practice. The teacher confirmed instruction.
  The student completed an independent check. The report kept the explanation and scheduled a review.
  A workbook retake required a new decision. The capstone test checked a defense correction and a retake.
  No paid grading requests ran. Keep practice off in the school app until the teacher approves the content.

## Publication timing on 26 December 2026

Commit `68e39c83c` keeps the publication in one transaction.
The original local function reached its one-second execution limit twice.
After the first failure the database contained no lessons, versions or phases.
The revised function uses the identifiers returned by inserts. It reuses the sections it reads for the activity checks.
It preserves unchanged links between lessons and standards.

- The publication tests passed 21 checks in two suites. They covered 31 of 33 changed executable lines.
  On the first load, direct reads by identifier fell from 395 to zero in the test.
  On the repeat load, section queries fell from 461 to one.
- The first revised load still timed out during other checks.
  After the checks finished, the load published all 89 lesson versions and 460 phases.
  All eight units returned seven distinct skills each. All 56 skills had a published evidence source.
- Repeat publication took 0.41 seconds of function execution time and 0.909 seconds overall.
  The comparison found no changes to 27 progress records, 10 submissions, two evidence records,
  five spreadsheet responses, six workbook attempts, 89 versions, 460 phases or 92 standard links.
- The dashboard, database and queue each showed four pending workbooks for 53 assigned students in 11 groups.
  The Lesson 2.1 report linked to the second attempt. The earlier revision was absent.

Run the publication rehearsal separately from builds and tests.
Keep publication timing under load open for the deployment check.
Verify simultaneous sign-in, accessibility, teacher workload, printing and review timing on school devices.

## Submission review and class results on 26 December 2026

The [interface plan](../bm2-ui-ux-remediation_20261223/plan.md) covers each of the 101 primary findings once.
These local checks support five findings. Keep the interface track open for classroom acceptance.

- BMT-13 and BMT-14. Commit `97b9ab417` shows submitted work and teacher actions first.
  It separates earlier versions from the current summary. It labels empty filters.
  Ten checks failed before the change. All 37 dialog checks passed after it.
- BMT-17. Commit `7ce16bc04` adds a key and a **Needs review** filter to both gradebooks.
  It uses the published passing score. It keeps a confirmed zero visible.
  An earlier attempt that needs a teacher decision keeps the student in the filter.
  The tests reproduced two missing review items and a loss of keyboard focus.
  All 51 gradebook and roster checks then passed.
- BMT-11 and BMT-12. Commit `f377874f3` counts each student once per lesson and per error type.
  A later draft cannot hide a submitted answer. The report excludes unmarked answers from accuracy.
  It shows questions by activity title and number. It links missed questions to student records.
  The report uses the current activities. Earlier versions remain in the submission history.
  For quizzes without stored question marks, the saved score and maximum must match the calculation.
  A matching total alone cannot detect every change to a question key.

The isolated checkout passed 699 tests in 74 suites. The tests covered 229 of 234 changed executable lines.
Formatting, lint, type checks, builds and Measure Doctor passed.

The first Chrome run failed to load a saved workbook during repository checks. The cause remains unconfirmed.
The next run exposed a focus error when the teacher closed the dialog before the gradebook updated.
After the fix, both Chrome tests passed with the built Worker and a temporary database.

- Chrome checked the dialog at widths of 390 and 1280 pixels. Tab stayed in the dialog.
  Escape returned focus to the original button. After the row disappeared, the filter received focus.
- The student could not load the teacher report. The teacher saw pending work and marked question results.
  The student reloaded the workbook and saw 9/10. The test checked corrections and a retake.
  The capstone retake required a new defense. Earlier feedback stayed with the earlier attempt.
- The database, dashboard and review queue each showed three pending workbooks for 53 students in 11 groups.
  The test used manual grading and synthetic accounts. It made no paid grading requests.

Repeat the workbook load under classroom traffic. Verify simultaneous sign-in and keyboard access on school devices.

## Published teacher plans and standards on 26 December 2026

- BMT-8, BMT-9, BMT-10 and BMT-29. Commit `40118cf11` shows one lesson heading.
  The time comes from the published phases. The page shows objectives, formatted text and activity titles.
  Teachers can open the assigned phase in student preview. The lesson plan has no workbook download controls.
  The lesson query adds the title of the linked activity. It does not add the activity grading properties.
- The seed test compared all 89 teacher plans with the student lessons.
  It reversed the phase and section records and included a newer draft.
  All 460 phases and 215 activity links matched. The plan excludes two unlinked activity definitions.
  Eight callouts in Unit 1 had visible Markdown. The shared renderer now formats the text.
  The published lessons have no video or image sections. Component tests used sample media.
- BMT-21. Commit `5d2b3f2ac` names the 85 course standards and groups them by unit and capstone.
  The student page lists the lowest results first. It separates zero from an absent result.
  Both pages link to separate evidence for the 56 individual skills.
- Commit `8f8efec4b` checks both reports in Chrome with a synthetic class.
  The first run found a second main landmark on the lesson page.
  Three tests confirmed that the lesson and standards pages repeated the layout landmark.
  After the fix, both Chrome tests passed with the built Worker and a temporary database.
  At 390 pixels, Lesson 1.3 showed its table without making the page wider.
  Chrome checked the first and last lesson controls, both directions and the lesson selector.
  The teacher opened Lesson 1.4 from the plan. Both workbook phases stayed read-only.
  The preview made no progress or workbook requests. The teacher used the keyboard to open Unit 1,
  sort the class and open an assigned student's standards. The grading and retake checks passed.
- Seven lesson tests failed before the first changes. A separate test reproduced the callout issue.
  The final focused run passed 778 tests in 85 suites. It covered 63 of 64 changed executable lines.
  The app and repository checks passed for formatting, lint, types and builds. Measure Doctor passed.

## Offline grading comparison on 26 December 2026

The offline benchmark prepared all 27 synthetic cases.
The teacher sheet matched 2,490 cells and 234 criteria, including the task text, cell references,
point limits and failed checks. This comparison checked the fixtures only.
The first three Unit 1 samples need independent teacher scores for 12 criteria.
No paid request ran. Keep the live comparison, school network test and release checks open.

## Full class gradebooks and printing on 26 December 2026

### Gradebook queries

- The original unit query exceeded the limit of 32,000 documents with a full course history.
  The assigned roster had 50 synthetic students and one demo account.
  Each synthetic student had 460 phase records, 85 standard results and 215 activity results.
  The first 25 students also had two retakes for each of the 87 workbooks.
  The test used 23,000 phase records, 4,250 standard results and 15,100 compact submissions.
  These records test reporting. They do not simulate 50 students writing workbooks at the same time.
- Each unit gradebook now reads up to five assigned students per query.
  The course and unit pages load the remaining groups in parallel. They keep the roster order.
  Each query checks teacher access. The page stops if the teacher loses access.
  A workbook still needs review until a teacher confirms the grade.
- All nine gradebooks returned 11 groups each. The comparison matched all 10,750 current results.
  The latest retake took precedence. The test found no duplicate results.

### Printing and preview

- For BMT-25, local Chrome first printed 189 pages because it expanded closed score lists.
  The revised course printout used nine landscape pages. It included all 50 synthetic names,
  all 450 score counts and the capstone score that the teacher opened.
  Unit 1 used 25 landscape pages. It kept all 1,600 marks across 11 lessons.
  Both tables fit the page. Lesson 1.3 kept its six phases on seven portrait pages.
  The printouts omitted navigation and controls. Verify the school printer separately.
- Before the change, a preview could report that the teacher sent feedback.
  A teacher and an administrator opened Lesson 1.8 in the local build.
  Each preview disabled all 20 ratings. Comments, workbook cells and the formula stayed read-only.
  Both users moved from phase 3 to phase 4 and then to phase 1.
  Neither preview sent feedback or wrote workbook or progress data.
  Keep the student save and phase failure check for BMP-29 open.
- The first automated print check used a link that the print layout hides.
  The corrected check followed the visible Unit 2 column. It found the teacher's 9/10 grade
  on both printed reports. Both Chrome tests passed, including corrections and retakes.
  The focused run passed 814 tests in 87 files. It covered 21 of 23 changed executable lines.
  The full Business Math suite passed 3,488 tests in 440 files.
  The app and repository checks passed for formatting, lint, types and builds.
  No live grading, school trial, publication or deployment occurred.

## Progress after multiple activities on 26 December 2026

- The published course contains 11 phases with more than one required activity.
  These phases have 24 required activities. The student must submit all required work.
  An automatic check must also meet its passing score. A pending workbook counts as submitted.
  It gives no skill credit or final grade.
- Nine initial integration and component tests failed. The app could request a progress update after the first activity.
  A student could submit incomplete peer feedback. A reload could hide earlier responses.
  Five more checks failed when the tests included partial journals.
  The revised forms wait for save confirmation and restore the student's work.
  The server checks the ratings and comments for all four categories.
  The lesson counts each activity once and keeps the server check for every phase.
- Four Chrome tests passed with a local production build and a temporary synthetic class.
  In Lesson 1.8, the student submitted feedback, reloaded the page and submitted the workbook.
  The browser returned status 503 for the first progress request.
  The student selected **Update progress**. Only the progress request ran again.
  The student reopened the feedback and the workbook. The database showed phase 3 as complete.
- In Lessons 1.9 and 1.10, the student submitted the workbook first.
  Each partial journal survived a reload. The phase stayed open until the student completed the journal.
- The student answered 70 questions across the ten limited quizzes in the eight unit assessments.
  Each passing result survived a reload. The student entered each offline example in the workbook grid.
  All eight phases waited for the workbook. Each had one progress request after the final submission.
  The 11 workbooks showed a pending first attempt. No live grading request ran.
- For the local check, use the built Worker, manual grading and the temporary demo class.
  Run `tests/e2e/peer-progress.spec.ts` with `BM2_E2E_PEER=1` and `NODE_OPTIONS="--import tsx"`.
  The test needs the local demo teacher login in memory. It creates one synthetic student.
  The test sets up the earlier reading phases through the application interface.
  It checks the target activities in Chrome. It does not measure full-period timing or concurrent use.
- The focused run passed 260 tests in 25 files. It covered 69 of 71 changed executable lines in the app.
  Formatting, lint, type checks, builds and Measure Doctor passed in the isolated checkout.
  Keep the school trial, teacher decisions, live grading and release checks open.

## Publication and class traffic on 26 December 2026

Use the built Business Math app and a disposable local database. Use synthetic accounts only.
Keep publication outside class time. The local tests found timeouts under load.
The tests do not establish the capacity of the school deployment.

### Publication

- Commit `b70a24e05` reads the seven course tables once in the publication transaction.
  The repeat test counted eight reads including the administrator check. It previously counted 444.
  An unchanged course required zero writes. It previously required 391 writes.
  A changed lesson and standard required two updates. A later draft did not block publication.
- During the initial publication, 25 students read the dashboard three times each.
  The 75 results showed either the empty course or all nine sections. Publication took 435 milliseconds.
- During three repeat publications, each student loaded the dashboard and lesson progress.
  Each student saved and reopened a workbook draft. All 75 student cycles passed.
  The third publication exceeded the local function limit. Earlier runs also had student timeouts.
- After the class test, the first table read failed on activities. Stop the local web app before the comparison.
  Three separate publications took 690, 425 and 422 milliseconds. All 13 tables matched the initial snapshot.
  The seven course tables contained 89 lessons, 89 versions, 460 phases, 759 sections, 92 standard links,
  85 standards and 218 activities. The six student tables contained 48 progress records, eight submissions,
  two evidence records, zero receipts, 29 workbook responses and five attempts. Two attempts had teacher decisions.
- In a separate rehearsal, add a link to Lesson 1.1 and a newer published capstone version.
  The older publication failed at the capstone. The database rolled back the earlier link change.
  All 13 tables matched the state before the rejected publication.

### Concurrent teaching and draft saves

- Commit `3a6381e2c` reduced the student profile reads per group from 27 to five in the roster test.
  The course and unit gradebooks loaded up to three groups at once. Both stopped after a denied group.
  The former teacher lost access after a transfer. Skill reports kept the full class check.
- Two local Chrome tests passed. Checks included manual grading, a correction, skill reports,
  a retake and a live defense record. The teacher used the built app. No paid grading request ran.
- During the browser run, 25 synthetic students used the local database functions directly.
  Start students five milliseconds apart. Wait 3.6 seconds between rounds. Run ten rounds without publication.
  Each cycle reads the dashboard and lesson progress, saves a new draft and checks the revision and formula.
  Of 250 cycles, 204 passed and 46 timed out. Both saves and reads timed out.
  In the last round, 15 students had the latest draft. Ten had an intact earlier revision.
  Repeating the ten saves with the original data and revision restored all ten drafts.
  This check used the test client. It did not verify a browser retry or a school network.
- With the web app stopped and no publication, the next 75 student cycles passed.
  Other local processes shared the computer. The results do not isolate a single cause.
  Repeat the combined test on the release target. Verify that the browser retains unsaved edits.
  Confirm every saved revision and formula after reload before classroom approval.
- The focused suite passed 847 tests in 90 files. It covered all 60 changed executable lines that it measured.
  Formatting, lint, type checks, builds and Measure Doctor passed in the isolated checkout.

## Workbook draft recovery on 26 December 2026

- Commit `a3d786700` protects a saved draft when a student retries a revision.
  A retry with the same cell values returns the original receipt.
  A different value for the same revision returns status 409. The saved cells do not change.
- In local Chrome, the app saved the formula `=F6-H6` in Lesson 2.1.
  The test replaced the first confirmation with status 503. The student could still see the formula.
  The student selected **Save draft**. The receipt matched the original receipt.
  The test sent `=F6+H6` for the same revision. The server rejected the change.
  After a reload, cell F7 still contained `=F6-H6`. The student submitted the workbook for teacher review.
- The first browser run timed out while the test tried to read the second response body.
  The revised test read both receipts when it intercepted the requests.
  The two Chrome tests passed with the existing synthetic class. The second run skipped roster creation.
- Component tests kept the local formula visible after a conflict and stopped a pending submission.
  The focused suite passed 221 tests in six files. It covered 24 of 25 changed executable lines.
  Formatting, lint, type checks and the Business Math build passed in the isolated checkout.
  The [concurrent class test](#concurrent-teaching-and-draft-saves) remains open.
  A successful manual retry does not establish that all students can save at the same time.

## Concurrent class verification on 26 December 2026

This check follows the [earlier save timeouts](#concurrent-teaching-and-draft-saves).
Use the approved local checkout, the built Worker, a disposable database and synthetic students.
Use manual grading. Block external requests. Start Chrome with the roster checks in
`tests/e2e/student-teacher-flow.spec.ts`. The results apply to this local setup only.

### Report reads and workbook timing

- Commit `898f3dddc` limited the skills page to the assigned roster and the review page to the school name.
  Neither page reads lesson histories to get the names. Unit reports use the unit and lesson indexes.
  Gradebooks skip activity sections for groups with no eligible submissions.
  They still show phase progress and exclude drafts and earlier enrollments.
- The first 250 cycles after this change had 15 save timeouts and eight reload timeouts.
  All 250 dashboard reads and 250 lesson progress reads passed.
  The browser also reported a failed capstone draft save. The app kept the input on screen.
- Commit `6b69a2c2e` moved the existing draft and workbook response functions to `convex/workbookDrafts.ts`.
  The new path does not load the full curriculum or the assessment engine.
  The database records, access rules and grade decisions did not change.
  Publish the database functions before updating the Worker. The previous Worker can use the old names.
  The old and new names returned identical draft data, workbook history and save receipts in the local check.

### Reproduction and results

Times in the table use milliseconds (ms).

Use 25 students for each round. Start them five milliseconds apart. Wait 3.6 seconds between rounds.
Each student reads the dashboard and Lesson 1.8 progress. Each saves a workbook formula and a unique revision.
Reopen the workbook. Check the formula, student entry and revision. Use a separate client for each student.
Use the application database functions for these 25 students. Use Chrome for the teacher and a separate student.
Do not count the database clients as independent browser sign-ins.

| Local check after both changes | Cycles passed | Median save time | Median reload time |
| --- | ---: | ---: | ---: |
| Before starting the Worker | 75 of 75 | Not measured | Not measured |
| First run with Chrome | 250 of 250 | 43 ms | 24 ms |
| Additional rounds | 250 of 250 | 21 ms | 11 ms |
| Second run with a larger teacher roster | 500 of 500 | 44 ms | 20 ms |
| Three repeat publications | 75 of 75 | 65 ms | 21 ms |

- All 1,150 cycles passed. Both Chrome runs overlapped the student checks.
  The browser finished before the last rounds. Do not count all 1,150 cycles as concurrent with teaching.
  In the first run with Chrome, 95 percent of saves took at most 118 milliseconds.
  Before separating workbook requests, the median successful save took 727 milliseconds.
  Local process load varied between runs.
- Both Chrome runs passed both tests. They included a lost receipt, conflict handling, teacher grading,
  a correction, skill checks, a retake, capstone draft recovery and defense recording.
- The repeat publications took 303, 266 and 284 milliseconds. Each returned 89 lessons.
  All 25 students retained revision 46 with the expected formula and their own entry.
  Keep publication outside class time until the release target passes the timing checks.
- The focused run passed 893 tests in 94 files. It covered 149 of 160 changed or moved executable lines.
  The full Business Math suite passed 3,519 tests in 441 files.
  Formatting, lint, type checks, builds and Measure Doctor passed in the isolated checkout.
- Repeat the class test on the release target. Verify simultaneous sign-in from the school network.
  Verify student access, teacher workload, accessibility and live grading separately.

## Workbook responses and account notes on 26 December 2026

### Student workbooks

- BMP-13. Use a text area for each written response. Keep the workbook cell and its saved value.
  Check the assigned data for all 89 workbook activities. The 87 graded workbooks and two guided
  activities have 153 written responses in 84 activities. The last response is in B48 of the capstone.
  Keep the row label visible when the student scrolls across the sheet.
  Number the separate sentences in instructions with three or more sentences.
- BMP-14. Show each criterion and its point limit before submission. The 87 graded workbooks have
  503 criteria. The tests checked each point limit and each set of descriptions. Keep private marking
  notes and worked answers out of the public descriptions. Distinguish the contribution, peer review
  and defense criteria for the eight unit projects.
- Show the teacher comment and confirmed marks for the selected submission.
  A teacher can enter up to 500 characters. A total alone gives no criterion marks or skill credit.
  Editing only the comment keeps the original grade date and later practice history.

### Local checks

Use a disposable database with synthetic accounts. Use manual grading in the built Worker.
Do not use student records, external model requests or production services.

- In Chrome, check the three public criteria for Lesson 2.1. Record a total of 9 out of 10 with a
  comment. Check the comment and the absence of marks in the student view. Correct the grade by
  criterion. Check the three marks and the new comment. Start a revision. Confirm that the feedback
  stays with its submission. Verify skill history, the retake and the capstone defense.
- In Lesson 1.4, enter a two-paragraph answer of more than 40 words at 390 pixels. Check the height
  of the text area and the first column position. Save the draft. Reload it and compare both paragraphs.
  A local connection closed while checking the guided activity on the first run. A full repeat passed
  on a new local database.
- BMP-11 and BMP-28. Place all 11 notes in Lesson 1.2 by keyboard. Move Accounts Payable to a
  different folder. Verify that the app sends no answer before Submit. Check the six incorrect
  notes after the single submission. Verify that each amount starts below the name at 1,366 and
  390 pixels.
- BMP-30. Use dark mode in Chrome. Check a sorted note and a peer question label for a contrast
  ratio of at least 4.5 to 1. Use the keyboard for all four ratings in Lesson 1.8.
  Retry a failed progress update without a second workbook or peer submission.

### Verification limits

- All 3,538 tests in 442 Business Math suites passed on the final files. Tests covered 137 of
  139 changed executable lines. The repository checks passed for formatting, lint, types,
  package builds and Measure Doctor. The Business Math type check and Worker build passed.
  Four Chrome checks passed. The final wording for the project stages and closing tasks was
  checked with the curriculum tests after the browser run.
- The offline comparison prepared 27 cases. Obtain independent teacher scores for the first
  three Unit 1 cases before live grading. Keep the school timetable, shared network sign-in,
  assistive technology, curriculum approval and deployment checks open.

## Shared-address sign-in on 26 December 2026

Before the change, one teacher and four students signed in. The other 21 requests returned
HTTP 429. Each request used the correct assigned credentials in a separate browser context.

- Reserve a place before looking up the account. Count failed and active checks together.
  Allow up to five in a 15-minute window. Wait briefly only while other checks are in progress.
  Do not repeat the password check. A successful check can release only its own place.
- Keep interrupted checks in the count. After 30 seconds with no change, stop waiting for an
  interrupted check. Ignore duplicate results and results from a prior window. Earlier records
  keep their counts. Publish the database functions before updating the Worker.
- Use the class login test on the built local Worker. Create a synthetic roster through the teacher
  account. Start all 25 sign-ins together. Check each student identity and open Lesson 1.3 in all
  25 browser contexts. Check all 25 teacher roster links. Use one address and the same database.
- Repeat with a second group during the same window. The 25 sign-ins took 1,155 milliseconds
  for the first group and 838 milliseconds for the second. All 50 lesson pages opened.
  The two times exclude lesson loading. Both teacher checks passed. The subsequent grading,
  correction, skill review, retake and defense checks passed on the same database.
- All 3,548 tests passed in 442 Business Math suites. Tests covered all 38 changed executable
  lines in the sign-in route and database functions. Formatting, lint, type checks, package builds,
  the Worker build and Measure Doctor passed in the isolated checkout.
- The test used a single computer. Five unsuccessful or interrupted checks can still delay a class.
  Verify the deployed app on the school network before release. Keep school sign-in open.

## Navigation and button layout on 26 December 2026

### Reproduction

Use the current shared account and navigation components in the isolated checkout.
Use the existing dependency lockfile. Build the Business Math Worker. Run Chrome against
a disposable local class.

- BMS-36. On the search page, the contrast ratio for Sign in was 1.04 to 1.
  Business Math did not include the shared component styles in its Tailwind sources.
- BMS-4. The course menu was missing at 375 pixels.
- BMS-37. All four action descriptions on the preface extended outside their buttons
  at 1,366 pixels. The 18 options on the Lesson 1.1 exit ticket already fit.
  The first Speed Round test pressed Start before the page finished loading.
  The test passed after it waited for the student account menu.

### Local checks

- Use the shared course menu from Business Math. Include the shared styles in this app.
  Keep the other courses unchanged. The student menu has eight links, including Dashboard
  and Study. At 375 pixels the student could open the menu and use Study from Lesson 1.3.
- Check the public search page and teacher dashboard in both themes. Check widths of
  390, 768, 1,024, 1,152 and 1,366 pixels. Verify all six course links, seven footer links,
  the public Sign in link and the teacher dashboard link in the account menu.
  Chrome measured a contrast ratio of at least 4.5 to 1 for each tested link.
  Verify Escape and focus return for the open menus.
- Wrap the four cash flow actions on the preface. Check their labels at 390 and 1,366 pixels.
  Check Speed Round before and after an incorrect choice. Use teacher preview to check all
  18 exit ticket options before and after a selection. The tests found no overlap or overflow.
- Repeat the full class test after updating the shared components in the verification checkout.
  The 25 sign-ins took 825 milliseconds. All 25 lesson pages opened. Check the teacher roster.
  Verify account sorting, peer feedback, revisions and all eight unit assessments.
  Check grading, corrections, skill practice, a retake and the capstone defense.
- All 3,551 tests passed in 442 suites. The tests covered all four new executable lines in the
  header. Chrome checked the style changes. Line coverage across the four selected files was
  78.88 percent. This includes the existing cash flow simulation.
- Formatting, lint, type checks and builds passed. The isolated checkout needed the current
  architecture declaration for the shared class code export. Measure Doctor passed after the
  declaration matched the committed package. Keep the school device check open.

## Delayed workbook grades on 26 December 2026

The local Worker used the production build, a disposable database and a model simulator.
The simulator intercepted the direct OpenAI request. It blocked all external calls.
It checked the task, the server checks, the model setting and the request to disable storage.
It also checked for profile fields and synthetic user names. The simulator used fixed scores.

- In local Chrome, 25 students signed in from one address. Each student opened a lesson.
  All 25 submitted separate Lesson 2.1 workbooks at the same time.
  All 25 received a pending receipt within 955 milliseconds.
  A repeated submission returned the same attempt. The simulator received 25 initial requests.
- The teacher gave one student 6 out of 10 before the proposal arrived.
  The late result did not change that grade. The teacher started a second review while the model was busy.
  The teacher changed a criterion and entered feedback. The free check showed the saved proposal.
  Both edits remained in the form. The attempt still needed a teacher decision.
- At the first count, 20 attempts had proposals. One had a final teacher grade.
  Four had no proposal after a timeout, a refusal, a rate limit and an invalid response.
  The teacher graded the refusal manually. An early retry failed.
  After the wait period, two simultaneous retries for the timeout made one model request.
  The other request received status 429. A further retry after success received status 409.
- The first run omitted the guided activity. The skill stayed unseen.
  A new student completed guided practice before submission in the second run.
  The proposal gave no credit. Approval changed the skill from pending to awaiting instruction.
  The student saw the public criteria. The teacher retained the original marking notes.
- A separate Chrome run checked the gradebook, a total without criterion scores,
  corrections, teacher instruction, independent practice, retakes and the capstone defense.
  A database test kept the original grade date when another teacher changed only feedback.
  A grade change updated the date. Missing task instructions prevented a new model request.
  Manual grading remained available.

The isolated checkout passed 3,565 tests in 442 suites. The coverage report showed
92.79 percent line coverage for the selected files. The tests ran all 33 changed lines
with statement start positions. The Business Math build passed. The root format, lint,
type, build and Doctor checks passed.

The local test measured receipt delivery with a simulator. It cannot establish model accuracy,
live latency, cost or capacity on the school network. Compare teacher scores with live results
only after secure setup and approval of the test budget. Keep production acceptance open.

## Full-year verification on 26 December 2026

Use the [curriculum overview](../../../apps/bus-math-v2/curriculum/accounting_excel_curriculum.md#semester-2) for the source lessons and the 13 weekly requirements. The app uses a common case for formula checks. Each student explains the effect on the proposed venture. The weekly lessons link back to individual skill practice. The graph has 101 lesson records. The original 168 practice records for 56 skills did not change.

The new course has 88 daily lessons and 13 weekly lessons. It has 508 phases and 228 activity references. The 100 teacher-reviewed workbooks have 564 public criteria. A two-period block appears as two periods of 40 minutes in the lesson. In Week 10, a test used 27 initial formulas and 20 fill actions. All 245 target cells passed. These checks do not establish how long a student will take.

The 60 points for weekly work use 142 possible marks. Use the journal criterion for Week 12. A total alone cannot separate the ten draft points. Correct a total-only grade by entering the individual scores. The original 24-point plan scales to 25 of the 40 final points. The teacher observes the 15-point presentation. The app excludes this record from preliminary grading and retries. The gradebook waits for all teacher decisions and a successful defense. A new submission requires a new decision.

An isolated test loaded the earlier 89-entry course. Two updates kept the original 89 lesson identifiers, 460 phase identifiers, section data and activities. The old final version remains available. The current version uses the original final workbook and a separate presentation record. A clean local database loaded 101 lessons in each of two runs. The second load used a fresh database.

The Business Math run passed 3,658 tests in 446 suites. The selected files had 92.51 percent line coverage. A later run passed 222 tests in 19 suites. It included the test for a partial list of published weeks. Two Chrome tests passed with synthetic accounts. The first attempt to test the Week 1 grade checked too soon. The repeat used the teacher control to check the saved proposal without another model request. It verified the weekly approval, final model, defense correction and retake. The local Worker used simulated proposals. It made no paid model request.

Keep BM-F, BM-G and BM-H open. The school timetable, defense capacity, teacher workload, approval of skill mappings, live model comparison, school devices and production release still need verification.

## Full-year database recovery on 26 December 2026

The previous course used the Business Math source at `6552a08aa`. The local test used a new database, synthetic accounts and a simulated grading service. Both Chrome tests passed on the earlier course. They created 23 progress records, eight submissions, two evidence records, four workbook responses and five attempts. The teacher made three grade decisions and recorded a defense.

The test stopped the local Worker before the comparison. It saved the database and checked its integrity. The test installed the updated functions on the isolated backend. It then published the 101-entry course twice.

| Table | Before | After | Restored |
| --- | ---: | ---: | ---: |
| Lessons | 89 | 101 | 89 |
| Lesson versions | 89 | 102 | 89 |
| Phase versions | 460 | 512 | 460 |
| Phase sections | 759 | 825 | 759 |
| Lesson standards | 92 | 105 | 92 |
| Competency standards | 85 | 85 | 85 |
| Activities | 218 | 231 | 218 |

The first update took 450 milliseconds. The second took 226 milliseconds. The older final version and its four phases explain the difference between 512 stored phases and 508 current phases. All earlier course identifiers remained. The earlier lesson versions, section content and activities remained unchanged.

The seven student tables matched after the update. They included the five sets of student records above, the empty receipt table and the empty competency table. The second publication left all 14 tables unchanged. A separate local backend started from the saved database. Every record in all 14 tables matched the earlier state after recovery. This test did not use the school deployment or school data. Repeat it on an approved deployment copy before publication.

## Full-year teacher decisions on 26 December 2026

An earlier attempt awaiting review could allow a final grade after the teacher marked the retake. Each of 14 tests reproduced the error. The gradebook now waits for all decisions. An earlier grade entered late cannot replace a later attempt.

Set `BM2_E2E_CAPSTONE=1` for the local browser rehearsal in [the development guide](../../../apps/bus-math-v2/DEVELOPMENT.md#workbook-review). With a new synthetic student, the test used signed-in requests to submit all 14 workbooks and a retake. It checked the server calculation for every target. It exercised a teacher correction that excluded ten draft points and counted the Week 12 journal. A live presentation could not request an automatic grade.

Chrome showed 142 of 142 for the weekly work, 25 of 25 for the plan and 15 of 15 for the presentation. The final grade stayed pending until the teacher scored the earlier attempt. A revised defense returned the grade to pending. A successful defense restored 100 percent. The new student still had 56 unseen skills and no practice history. These synthetic scores test grade calculations. They do not measure teaching quality or agreement with a live model.

The focused run passed 157 tests in six suites. Line coverage in the gradebook module was 90.55 percent. The local Worker used manual grading. The classroom trial, live model comparison and release checks remain open.

## Full-year class reporting and review on 26 December 2026

The local class had 50 synthetic students and a demo account. Each synthetic student had 508 phase records and 85 standard records. The test loaded 25,400 phase records, 4,250 standard records and 15,000 first-semester submissions. The first 25 students had two retakes on each of 86 first-semester workbooks. The compact first-semester fixtures test reporting. Their scores do not indicate mastery.

The test used the current 14 capstone workbooks. It validated 530 targets for the reference submissions. The local application functions processed 700 attempts in groups of up to four students. The teacher entered synthetic manual scores for 650 attempts and recorded 50 successful defenses. The test left 50 Week 10 workbooks pending. This workload differs from 50 simultaneous saves.

The nine unit gradebooks returned 11 groups each. The 50 student histories produced 11,400 current activity results. Each gradebook showed the latest attempt. Each student had 101 completed lessons, one pending workbook and a pending capstone grade. The course overview agreed with the unit reports. The unit reads took 1.04 to 3.57 seconds each. The overview took 1.55 seconds. These times apply to the local database.

### Review screens

Chrome listed all 50 attempts across pages of 20, 20 and 10. The first test read the next link before the new results arrived. The repeat waited for the first displayed attempt to change. It found 50 distinct attempt links. The capstone gradebook showed the 50 student rows.

Week 10 has 245 cells with checks. Teachers can inspect the passed cells in groups of 97, 60 and 88. The initial view keeps failed checks, blanks, written responses and unchecked work visible. A large group reports the count of passed checks and any cited by the model. The full workbook remains available. The Week 12 total-only warning explains that the teacher must score the journal separately.

| Chrome viewport width | Rubric height with passed groups closed | Rubric height with passed groups open |
| ---: | ---: | ---: |
| 390 pixels | 1,407 pixels | 27,061 pixels |
| 1,280 pixels | 1,067 pixels | 24,841 pixels |

These measurements used a correct model. Neither page had horizontal overflow. The test used Enter and Space to open and close the groups. A separate signed-in student and teacher run checked the journal warning, keyboard focus, rubric scores, the defense, the retake and the 56 untouched skill histories.

The teacher entered 50 manual Week 10 scores from 11 to 16. All 50 final grades matched the independent calculation for six score levels. The queue emptied. The course overview showed no pending workbook for the 50 students. The focused run passed 130 tests in six suites. Line coverage for the workbook review component was 98.51 percent. Keep the school workload trial open. Page height cannot establish teacher review time.

## Full-year grading evidence on 26 December 2026

The local test checked 86 unit workbooks and 13 weekly capstone workbooks. It used the published rubric and the server calculation for each workbook. The 99 workbooks had 1,521 checked cells. Each test used a reference formula, a fixed result and a blank cell. The fixed result matched the original value. It failed when an input changed. The test compared all 297 simulated requests with the assignment, rubric, sheet order, locked values, submitted evidence and server checks.

The model instructions require an explanation for a failed check. The local simulator deliberately gave full credit for incomplete work. The review page warns the teacher about full credit when a check fails, a required cell is blank or the model reports missing evidence. The teacher can inspect the evidence and approve or change the score. The warning does not change points or grant skill credit.

The submission and retry routes already excluded the observed presentation. A direct call to the grading function could still send it to a provider. The function now excludes that record before it calls OpenAI or OpenRouter. Both tests recorded zero provider calls for the presentation.

The focused run passed 195 tests in nine suites. Line coverage for the grading function and review component was 99.01 percent. Two Chrome tests passed on the local Worker. The signed-in test checked the Week 1 warning and teacher approval. The offline benchmark ran separately. These checks do not measure live model accuracy, cost or latency. Keep the teacher comparison and spending approval open.

## Capstone skill review on 26 December 2026

The teacher plan and student lesson use the same 41 links to 31 Semester 1 skills. Each weekly list has two to four skills. A student can open individual practice. A teacher can open the class report. The selected row receives keyboard focus after the report loads. Opening a report does not record instruction.

| Week | Review change | Reason |
| --- | --- | --- |
| 2 and 4 | Remove the unpaid invoice calculation. | The students compare vendor quotes or classify paid expenses. Neither task asks for a payable balance. |
| 7 | Use gross pay, deductions and net pay. | All assigned hours use the regular rate. |
| 11 | Use operating income. | Students compare profits as assumptions change. |
| 12 | Use the cash balance after a change. | Students compare opening and closing cash in a backup chart. |

The Week 2 links review validation and chart skills. The teacher checks the mean, median and sample standard deviation in the workbook. The 56 skills have no direct measure of sample standard deviation. No capstone grade, link or group task creates independent evidence.

The focused run passed 125 tests in 13 suites. Line coverage for the four selected files was 94.73 percent. Three local Chrome tests passed. The signed-in test used the keyboard to open the Week 1 link for both roles. The manual grading test checked the destinations of all 41 links in each role. The teacher scored all 14 capstone records and corrected the Week 12 reflection. The test checked a retake and a change in the defense outcome. The final grade reached 100 percent. All 56 skill histories remained empty for this synthetic student. The local test enabled skill practice. Teacher approval remains necessary before release.

## Missed independent checks on 26 December 2026

The class report lists a student under **Missed checks** when the latest independent check for a skill is incorrect. Select the name to open the individual skill report. Before the next check becomes due, the report can show the saved explanation. The class list contains no questions, answers or explanations.

The server uses the same cutoff time for all groups. It reads the latest check by student, skill, review activity and origin. For an incorrect answer, it verifies the current instruction and classwork decision. It excludes checks from an earlier enrollment or before the current grade or instruction. The list remains visible when review becomes due. A correct check clears it. A new pending workbook hides the earlier result. A missed check does not request a workbook revision or change the grade.

The focused run passed 96 tests in six suites. Line coverage for the three selected files was 99.71 percent. The checks covered grouped reads, a repeated answer, recovery, changes to grades and enrollment, and access by the assigned teacher. Two Chrome tests passed on a local Worker. The teacher opened the linked result for Lesson 2.1 with the keyboard. The saved explanation appeared without the next question. A new attempt moved the student to pending review. The local service simulated all model requests. Verify access and response time again on the school deployment.

## Individual practice feedback on 26 December 2026

The server saves the question and selected answer with each new incorrect independent check. It uses the existing practice submission. A choice number alone cannot identify the answer if the wording or order later changes. Earlier records keep their original explanations. The app does not infer missing text.

The student and assigned teacher can review the original question, choice and explanation until the next check becomes due. A new pending attempt removes the earlier feedback from the current report. The class list contains no answers. Selecting a prerequisite moves keyboard focus to its row in the same report. The student can then open the lesson or practice when eligible.

The focused run passed 111 tests in seven suites. Line coverage for the three selected files was 99.72 percent. The tests checked earlier submissions, correction, retry, retention and the next review with a simulated clock. A regression test caught stale feedback when a retake arrived during a refresh. The updated report passed that test.

Two Chrome tests passed on a local Worker with synthetic accounts and simulated model calls. Both roles used Enter to follow all five links in Units 1, 2 and 4. The student saw the selected answer after reload. The teacher opened the same answer from the class report. A second workbook attempt left the grade pending. Both reports withheld the earlier feedback. The test did not enable practice in production or establish long-term retention.

## OpenAI trial preparation on 26 December 2026

The proposed trial uses the three synthetic Unit 1 cases. It needs independent teacher scores for 12 criteria. It also needs a new key through the approved secret channel and explicit approval for the model and spending limit. Do not use a key from chat. Do not put a key in a file or a command. No approval, live requests or provider charges were part of this rehearsal.

The proposed model is `gpt-5.4-mini-2026-03-17`. The [OpenAI model page](https://developers.openai.com/api/docs/models/gpt-5.4-mini) lists the Responses endpoint and structured output support. Check the rates before a live run. The estimate uses US$0.75 per million input tokens, US$0.075 per million cached input tokens and US$4.50 per million output tokens. The benchmark requests standard processing. The [processing tier guide](https://developers.openai.com/api/docs/guides/fast-mode) explains project defaults. The classroom settings remain unchanged.

The three request bodies measured 5,272, 5,243 and 4,941 bytes. Bytes do not give an exact token count. Allowing 8,000 uncached input tokens and the full 4,096 output tokens per request gives US$0.073296 for three. Counting even 400,000 input tokens per request and all 4,096 output tokens separately gives US$0.955296 for three at these rates. These calculations cover standard text tokens only. Neither figure is an invoice or an enforced spending limit.

For this model snapshot, the command reports `estimatedCostUsd` for each request with confirmed standard processing and valid usage. It counts reasoning tokens once within output. It prices cached reads separately. A different response model or tier, unpriced cache writes or missing usage stop the trial with a null estimate. Check actual charges before any retry. For other configured models, review the reported usage against the applicable rates separately.

The offline command checked 27 cases. The score check validated three synthetic records without a request. The simulator intercepted all model calls. It tested all 27 cases in the comparison set. The command completed three matching cases. In separate runs it stopped after one request for a model mismatch, tier mismatch, cache write, absent usage, incomplete response or scoring difference. It retained the estimate for a billed incomplete response. The focused run passed 158 tests across five suites. Line coverage for the two selected files was 93.52 percent. Scoring agreement, latency, actual cost and reliability still require live verification.

## Project timing and release checks on 26 December 2026

All 24 unit project days used to reserve 23 minutes for instructions without a workbook. Students could open the workbook for only nine minutes. The workbook now opens in the 27-minute work phase. The activity identifiers and phase order stay the same. The lesson shows one set of objectives and the published instructions. The former guidance used the lesson number to select a task. It asked some students for a screenshot or a PDF. It also treated some capstone weeks as tests.

Chrome showed 5 minutes to plan in Lesson 1.8. It showed 27 minutes with the workbook in Lessons 1.8 and 7.8. Week 5 of the capstone showed two 40-minute periods for workbook work and 40 minutes for reflection. The local teacher preview used the built Worker and a fresh database with 101 curriculum entries.

Time the work with students before the classroom release. Check the first project in Units 2 and 7. They have 47 and 56 target cells. Account for formula fill and peer review. Check the Unit 1 test separately. It has 21 questions and a workbook. The other unit tests have seven questions and a workbook. Keep the 40-minute limit. Measure completion time before changing the tasks.

The [planned release procedure](../prod-deploy-pipeline_20261114/plan.md#phase-s3-bm2-under-the-pipeline) requires an explicit workbook provider. Check the secret names and approved model. Keep skill reviews off until approval. If older data prevents a schema update, preserve it and verify recovery. No release or paid call occurred.

Commit `f00c98df5` passed 3,808 tests in 446 files. The first run included the new project test before the change. A graph preview also timed out. It passed alone and in the full repeat run. The first root type check found older Integrated Math tests in the separate verification copy. After the refresh from committed sources, the root type check passed. Format, lint, type checks, builds and Measure Doctor passed.

All five signed-in Chrome tests passed with the documented TypeScript loader and manual grading. The student saved both Lesson 1.8 activities. A retry updated only progress. Lessons 1.9 and 1.10 restored saved work. Each of the eight unit tests required all quizzes and a submitted workbook. The browser test times do not measure student work time.

## Project work and feedback on 26 December 2026

Commit `16e4c2a0d` links each revision and defense to the previous workbook in that unit. Open the link from the planning step or the workbook step. Check any teacher feedback in the new tab. Return to the current stage. A saved draft opens first. Otherwise, the app can use the last submitted workbook from the previous stage.

Units 4 to 6 name the sheet for the explanation. The project notes go on **ReviewNotes**. Units 7 and 8 ask for a first peer suggestion and revision on Day 8. Day 9 explains how to test an input, restore the workbook and revise the formula. Unit 8 uses 90 to 120 seconds for its demonstration.

- The built Worker used manual grading and an isolated database with 101 curriculum entries. Six Chrome checks passed. The new check submitted 24 workbooks for one synthetic student. It compared every restored value at each of 16 transitions. The comparisons covered 428 editable cells across both transitions in all eight units. Each new response started blank. The new stage had no grade, history or completion credit.
- The repeat run included a manual teacher decision for Lesson 2.8. The student opened that feedback from Lesson 2.9. The previous comment appeared only on Lesson 2.8. The student continued in Lesson 2.9. All 16 transitions passed again.
- The first accelerated run reached the limit of 60 phase updates per minute. The test now waits for the server's retry interval before it repeats setup with the same request identifier. The server limit did not change. Follow the local setup for [multiple required activities](#progress-after-multiple-activities-on-26-december-2026).
- All 183 focused tests passed. Format, lint, types, builds and Measure Doctor passed. The checks do not establish how much time students need in class. Keep the school timing checks open.

## Publication and weekly journal checks on 26 December 2026

### Project publication

The earlier full-year course and the revised project days had the same lesson versions. The seed rejected the revised phases. The update gives the 24 project stages new lesson versions. It keeps the original workbook identifiers. Each student completes the revised phases. The app keeps prior progress with its original version. A student can reuse a submitted workbook without another submission.

- The rehearsal loaded commit `dae4b9cb5` into an isolated database. A synthetic student submitted work in Lessons 1.8 and 1.9. The rehearsal added a teacher decision and a Unit 7 draft.
- The first update kept all 230 activities, six progress records, five activity submissions, two workbook attempts and three workbook responses unchanged. The records included the decision and draft. The course still has 101 current lessons. It now has 125 lesson versions and 604 phase versions, including history.
- The second update returned the same rows and values across the eight tables. No production data changed.

### Weekly journal questions

The weekly lesson, first grading request and teacher review use the same journal question for new submissions. The server saves the question with each attempt. A retry uses the saved question. Earlier attempts keep their original instructions. A missing journal earns zero. A partial response earns half a point. Full credit earns one point. The app rejects a model proposal that gives credit for an empty journal or uses a different point value. The attempt stays available for manual grading.

### Week 12 and the final score

Students see a profit comparison and a cash comparison. The grading guide asks for the rehearsal time and a slide change based on feedback. The ten pitch draft points give feedback only. Only the journal point counts toward the capstone score. If a teacher enters a total alone, the student sees that the teacher still needs to score the journal.

The Chrome rehearsal used the built Worker with manual grading. It checked all 12 journal questions in the teacher evidence. It verified the two comparisons, a total-only grade and the corrected journal score. The test returned to Week 12 after opening Week 13. It waited for each page to load before opening the skill links. A pending decision or a defense that needed revision withheld the final score. The teacher completed the reviews and confirmed the defense. The gradebook showed 100% for the synthetic full-credit case. All 56 skills remained unseen.

The focused run passed 881 tests in 52 files. The model tests used simulated responses. No live model call, paid trial, school test or deployment occurred.

The offline command also verified the 27 comparison cases and their 234 draft criterion scores. A teacher must still score the synthetic cases independently before the paid comparison.

### Week 13 presentation schedule and workbook corrections

Unit 1 previously averaged 70 minutes per lesson. It had no single 70-minute period. All eight units now require 40 minutes per lesson. The capstone workbook phase spans two 40-minute periods. These estimates do not establish how long students need in class.

Week 13 allows early submission. Use the following steps to plan the final week.

1. Count the teams. List the students who must answer a question for each team.
2. Reserve up to 11 minutes for the pitch and 3 minutes for the model tour. Add time for each student to answer a question. Include peer critique and the change of teams.
3. Assign a time after the team members submit their plans. Start while other teams finish their work. Give each student time to observe another team.
4. Reserve a separate 40-minute period for the presentation record and 500-word reflection after the defense. Use Day 5 or a later period. Check the available periods before graduation.

For example, two teams can use 28 minutes for the two pitches and tours. A 40-minute period then has 12 minutes for all answers, critique and changes of teams. Schedule fewer teams if those tasks need more time. This example does not set a defense time. The school timetable, class size and time for each student still need confirmation.

The publication test kept the plan and presentation activity identifiers through Week 13 versions 4 and 5. Historical progress remains under the previous version. Students can reuse the submitted work when they complete the revised phases.

The local Chrome test checked all 13 weeks with a teacher and a student. The final schedule appeared in both views. The 14 workbook decisions and live defense produced the expected grade. All 56 skills remained unseen. The first run waited for network traffic to stop and timed out on Week 1. The repeat run checked the lesson controls directly. One teacher overview query took 845 milliseconds against a one-second limit while other checks ran. Repeat the timing check on the school deployment.

The last workbook attempt now shows the limit. Students can still check a pending review. The skill report directs students to the teacher if no attempts remain. An assigned second teacher can repeat an identical feedback correction without a new grade, a new grade date or duplicate skill credit. A different correction with a stale revision still fails.

The first full run found a stale Week 13 graph reference. The second run exposed a test that read the immediate response while the saved answer replaced it. The final run checked both states in order. All 3,824 tests in 446 files passed. Formatting, lint, type checks, the builds and Measure Doctor passed. The test used synthetic accounts and manual grades. No paid test or production release occurred.

### Teacher reports after independent practice

The earlier 845-millisecond warning came from the course overview. Both gradebooks and the teacher dashboard read unrelated practice submissions. These reports now omit spaced review records. The dashboard still counts pending workbook attempts from earlier lesson versions. The overview checks the individual Lesson 1.1 explanation. The unit gradebook reads each published activity once per student. It reads the unit links even for students with only drafts. It skips the activity details if the student has no submitted work.

The local database held 50 synthetic students and one demo student. The 50 students had 25,400 completed phases, 4,250 standard results and 16,400 submissions. The first 25 students had two retakes on each of the 100 workbooks. Each student had one earlier or current attempt that needed review. The initial course overview took 1.56 seconds. After six practice submissions per skill for all 56 skills, the same overview took 1.96 seconds. The 16,800 extra submissions tested the report load. They did not simulate student learning or establish mastery.

The first comparison found that the new index changed score order. The revised query restores the original order. The final comparison used the same data for both versions. All 561 rows matched exactly across the dashboard, course overview and nine unit gradebooks. Each report used 11 groups.

| Local read | Earlier query | Revised query |
| --- | ---: | ---: |
| Course overview | 3.20 s | 1.62 s |
| Teacher dashboard | 1.48 s | 0.89 s |
| Unit 1 gradebook | 1.16 s | 1.03 s |
| Capstone gradebook | 1.72 s | 0.79 s |

These are elapsed times for one comparison. They include the client requests. The host load and the order of the runs can affect the results. Repeat the check on school equipment. A signed-in Chrome session checked the 50 names, 50 pending workbooks and 5,050 completed lessons. It checked 550 lesson buttons in Unit 1 and 650 in the capstone.

For a release with existing submission history, first stage the index on `activity_submissions` with the previous query code. Use `by_user_and_mode_and_stable_activity_id` with fields `userId`, `submissionData.mode` and `stableActivityId` in that order. Set `staged: true` for this first deployment. Wait for the index to finish building. Then deploy the checked-in schema and new queries together. The local rehearsal used both steps. The production release remains open in BM-H.

The local regression run passed 887 tests in 93 files. The focused run passed 68 tests. It covered 94.1 percent of the lines in `convex/teacher.ts`. Formatting, lint, type checks, both builds and Measure Doctor passed. No model call, paid trial or production change occurred.

### Source evidence in the final plan

Week 13 requires at least three earlier unit models. The previous complete sample cited only Unit 8. The saved grading instructions also omitted the number of models. The lesson, student guide, public rubric and new grading requests now use the same requirement. The student must identify the cells, revisions and authors. The student must cite sources and disclose assistance. Existing attempts retain their saved instructions. The total stays at 24 points, including 2 points for evidence.

Cases 25 to 27 use the same evidence. The comparison changes only the planned tour. Check the following examples against the Day 10 workbooks.

| Source | Capstone change |
| --- | --- |
| Unit 3, CashFlow!B8 | CashFlow!B4 uses opening cash from Inputs!B11. Closing cash is $3,445. |
| Unit 5, Statements!B4 | Balance!B2 includes opening equipment. Net equipment is $9,345. |
| Unit 8, Income!B4 and Dashboard!B4 | Interest of $20 reduces net income from $1,575 to $1,555. The minimum sales volume rises from 190 to 191 units. |

The offline comparison checked 27 assignments, 2,490 cells, 234 criteria and 12 failed checks. Chrome checked the updated teacher sheet at widths of 390 and 1,280 pixels. The score checker accepted all synthetic marks. The sheet made no network requests. Teacher scores must replace the draft marks for a live comparison. In Case 20, assess the explanation separately from the correct calculations.

The two curriculum sheets matched 56 skills, five prerequisite links, 112 task mappings and 203 rubric entries. The review covered 168 skill questions and 112 practice questions with their answers and explanations. This comparison does not approve the material.

A teacher and student account on the local Worker showed the same Week 13 rule. The submission test checked the initial request, saved evidence and retry for all 13 weeks. The regression run passed 1,283 tests in 97 files. The three measured modules had 92.66 percent line coverage. Format, lint, type checks, builds and Measure Doctor passed. The model tests used simulated responses. The live trial and production release remain open.

## Current skill unit

The dashboard and Skill progress use the same current lesson. The student can select any of the eight units. A link to a specific unit takes priority. Each capstone week opens the unit of its first review skill. Use Unit 1 if there is no current lesson. A draft can exist before the first result. The page shows “No result yet” in this case.

On 26 December 2026, two complete Chrome runs used separate synthetic students. Week 13 opened Unit 3. After the student started Lesson 6.1, direct entry opened Unit 6. A link to Unit 8 opened Unit 8. The teacher checked all 14 capstone records. The 56 skills received no credit from those records.

The first run stopped when the local server returned HTTP 500 for the Week 7 activity. Other checks were running at the same time. The cause is unknown. Both repeat runs passed with the same build after the other checks finished. Check activity loading during simultaneous student and teacher use on the school network before release.

The regression run passed 334 tests in 53 files. The four measured files had 100 percent line coverage. Format, lint, type checks, builds and Measure Doctor passed. The browser used manual grades. The paid trial and production release remain open.

## Week 7 recovery

On 26 December 2026, the local Chrome test simulated two server errors for a signed-in student. The first error stopped the activity download. The second error stopped the saved workbook download. The student used Enter and Space to retry the two reads. The original teacher grade appeared. The database query returned one attempt and one history entry. The teacher checked all 14 capstone records in the gradebook. The 56 skills received no credit from group work.

Activity and workbook reads now stop after 20 seconds. Select Retry activity to load only that activity. A workbook retry requests only the saved work. During Check review, the student must wait before starting a revision. A missing or earlier result cannot replace the pending attempt. The tests verified the saved formula after a timeout. They also verified a delayed review, a missing response and a later teacher grade.

The activity route logs only the step that failed. The original Week 7 error remains unexplained. Check simultaneous student and teacher access on the school network. For publication, keep builds and tests separate. The local publication exceeded the execution limit during a build. The function ran for 1.71 seconds. The repeat after the build took 0.66 seconds of function time. It published all 101 entries on the same local database. Verify the limit on the release target.

The local run passed 409 tests in 60 files. The measured routes and components had 94.54 percent line coverage. Format, lint, type checks, builds and Measure Doctor passed. The browser used synthetic work and manual grades.

## Grading trial budget on 27 December 2026

Commit `2b0fe87b1` adds an optional check for a single live comparison. The proposed trial uses `--live --limit 3 --budget-cents 100` only if Daniel approves US$1. An offset goes before the budget. Approval, independent teacher scores and a new key through the secure channel remain open. Do not use a key from chat.

Before each approved comparison, confirm the [model rates and context window](https://developers.openai.com/api/docs/models/gpt-5.4-mini). Check the [pricing terms](https://developers.openai.com/api/docs/pricing) for extra account charges. The calculation covers standard text tokens for `gpt-5.4-mini-2026-03-17`. It allows 400,000 uncached input tokens plus the configured output limit of 4,096 tokens per request. The command rounds the batch estimate up to the next whole cent. Three cases reserve 96 cents. This figure is a planning allowance. No funds move during the check.

The check rejects an unknown model or an amount below the full allowance before it sends any work. A run without the budget option keeps the earlier behavior. The command cannot limit charges on the account or track earlier runs. Check actual charges after any failure. Deduct them from the approved amount before a retry. Keep the classroom provider settings separate.

The simulation rejected three cases at 95 cents, four at 100 cents and 27 at 859 cents. It completed three at 100 cents and 27 at 860 cents. These are test inputs. No paid requests ran. The tests also checked an offset and a provider failure after one request. The regression run passed 224 tests in 31 files. The two measured files had 94.08 percent line coverage. Formatting, lint, type checks, builds and Measure Doctor passed.

## Full-width quiz input

Commit `a8e121931` uses the shared keyboard conversions from `2fa0a6643`. The same checks apply to new student answers and the teacher summary. A student can enter `$1,750` or `＄１，７５０`. The app keeps the original text. It rejects incorrect grouping, other currency symbols and percent signs. This change applies to quizzes. It does not change the spreadsheet parser.

Older quizzes store the answers and the total. If the current marks disagree with the original total, both reports omit the item marks. The student can see the original score and ask the teacher for help. The retry limit still applies. No saved grade changed. Equal totals alone cannot prove which items were correct if a key changed.

All 155 numeric prompts accepted equivalent full-width numbers. The other 53 prompts have choices. The focused run passed 860 tests in 62 files. Line coverage for the number checker was 91.66 percent. Formatting, lint, type checks, builds and Measure Doctor passed in the isolated checkout.

The first local Chrome run omitted the switch for draft practice tests. The second assumed the student would resume Lesson 1.3 after opening Lesson 5.3. The revised test checks the latest unfinished lesson. During repository checks, the teacher opened the final submission to correct a defense. The dialog reported a server error. The gradebook still showed the original grade and defense. A local workbook submission also took 909 milliseconds of the one-second limit. The cause of the read failure is unconfirmed.

The next run saved the defense correction and retake. The simulator awarded a point for a blank Week 1 reflection. The app rejected the proposal. After the simulator assigned zero for the missing reflection, both Chrome tests passed on a fresh local class. Check submission reads under school load before release. Lesson 2.1 awarded one point for `＄３，５００．００`. A repeat request returned the original result. The teacher saw the original amount. Keep the draft questions off in school until the teacher approves them.

### Comparison with the December review

The 17 priority findings in the [interface review](../../reports/ui-ux-review-bus-math-2026-12-23.md) refer to the earlier course. Use 101 distinct lesson links for BMS-3. The local check counted 88 daily lessons and 13 capstone weeks. All eight units require 11 periods of 40 minutes each. Each capstone week reserves five such periods. Confirm the weekly timetable before scheduling.

- BMP-1, BMP-2 and BMP-3. Keep the guided spreadsheet scorer in Lesson 1.7. It checks the model and requires a response in B21. The teacher discusses the response. Check the quiz choices, amount formats and feedback separately.
- BMS-1, BMS-3 and BMS-7. See [Lesson navigation](#lesson-navigation-on-26-december-2026) and [Quiz feedback and progress recovery](#quiz-feedback-and-progress-recovery-on-26-december-2026). Check the resume link after study practice.
- BMS-8, BMS-2, BMP-5 and BMP-6. See [Unit practice tests](#unit-practice-tests-on-26-december-2026) and [Glossary study](#glossary-study-on-26-december-2026) for the lesson mappings and keyboard checks.
- BMS-36, BMS-37 and BMP-30. See [Navigation and button layout](#navigation-and-button-layout-on-26-december-2026) and [Workbook responses and account notes](#workbook-responses-and-account-notes-on-26-december-2026) for the contrast and layout checks.
- BMT-1, BMT-4, BMT-5 and BMT-18. See [Teacher access](#teacher-access-on-26-december-2026) and [Daily Practice](#daily-practice-on-26-december-2026) for student records, restoration, login cards and topic selection.

These results combine earlier local checks with the current rehearsal. The school device checks and release review remain open.

## Teacher submission reads

Commit `f021e38c5` limits the records for one gradebook cell. The submission dialog calls `/api/teacher/submission-detail`. The route checks the teacher and school. The internal query checks the assigned student and enrollment. It reads progress for the current lesson phases. It also reads attempts for activities in earlier published versions of the lesson. It keeps the original order and the latest grid for each activity. The query does not write grades or progress.

The test counted matches on each index before any additional filtering. It used one synthetic student with a full year of work. The selected lesson had one phase and two activities.

| Record type | Before | After |
| --- | ---: | ---: |
| Phase progress | 508 | 1 |
| Workbook attempts | 100 | 1 |
| Activity submissions | 228 | 2 |

The counts exclude roster and curriculum lookups. They do not measure production traffic or prove the cause of the earlier server error. The class and course reports still require records for multiple lessons. Verify the read time with a full class on the school network.

The focused checks passed 799 tests in 63 files. Line coverage for `convex/teacher.ts` was 95.98 percent. The local database loaded 101 lesson entries. Both Chrome tests passed with simulated proposals. The browser returned one test error when the teacher opened a saved defense. The dialog hid the decision controls. The teacher pressed Enter on **Reload submissions**. The original outcome and comments returned. The teacher corrected the defense and checked the retake. No paid requests ran.

### Lesson 1.7 submission

Commit `45b5b3206` covers BMP-1. The student classified three accounts and entered five linked formulas. Leaving B21 blank kept Phase 4 locked. The app identified B21. After the student explained the effect of collecting cash, the app confirmed the formulas and saved Phase 3. The student opened Phase 4 and found **Submit for review**. The teacher discusses the explanation. A guided check cannot establish independent mastery.

Chrome passed the three tests for Lessons 1.2, 1.7 and 1.8 on the same synthetic account. The temporary test file failed the first format check. After its removal, formatting, lint, type checks, builds and Measure Doctor passed in the isolated checkout. Keep live grading, teacher approval, school tests and release open.

### Package 1 review on 30 December 2026

Local work used synthetic people. No school data or paid model was used. The test used the installed dependencies and the cached local Convex backend. The local Worker served the built app. Chrome loaded the matching static files from the build folder. The test database contained the earlier phase completions for the selected lessons.

#### Accounts

The first teacher was created on 12 consecutive empty databases in two diagnostic runs. Each run verified the credential at 120,000 iterations. The two failed runs on 28 December left no teacher record. Only the general server error was captured. The cause remains unknown. If it recurs, keep the request ID, deployment name, time and function name. Check the private Convex function logs for the failure category. Do not copy secrets, arguments or student records. Inspect the three setup tables before any retry.

The local Worker admitted 25 students from one address. Ten failed or unfinished checks on one username use its limit for the rest of the 15-minute window. A successful check releases its own place. Another student can still sign in. A person who knows a username can deliberately block that account again. The student can wait for the window to expire. The assigned teacher can also reset the password after confirming the student's identity. This clears the limit for that student. The teacher gives the student the new password privately.

Chrome returned to sign-in after deactivation. A different student signed in on that browser. A reset and a password change both ended earlier sessions. A password change issued a replacement cookie. Earlier cookies have only a whole-second issue time. An earlier cookie issued in the same second as a reset can survive the comparison. New cookies include the credential update time in milliseconds.

#### Live Worker check for B2-auth-01

Leave the Worker offline until the release owner authorizes the check. Use the approved isolated school test environment on Cloudflare. Do not use a local URL or a real student. Keep demo seeding off.

1. Record the approved build commit, Worker version, HTTPS host and paired Convex deployment. Check the deployment names against the release record. Confirm the matching private password actions are present. Keep the normal password settings.
2. Use an existing synthetic teacher with a normal credential. Confirm the iteration count is 120,000 in the private account record. Do not copy the credential or session cookie.
3. In a fresh browser, open `/auth/login`. Check that the page contains no demo buttons. Enter one wrong password. Check that `POST /api/auth/login` returns 401. Sign in correctly. Expect 200 and the teacher dashboard. Confirm the private verification action ran.
4. Create one synthetic student in the roster. Open a separate private browser. Sign in as that student. Open a lesson. Keep the first student session open. Sign in again in another browser profile. Change the student password there. Reload the first profile. Expect sign-in. Confirm the second profile still opens a lesson.
5. Reset the student password as the assigned teacher. Confirm the second student session ends. Check that the previous password fails and the replacement works. Confirm that both private password actions completed without a Worker iteration error.
6. Record only the time, status codes, versions, elapsed times and pass or fail result. If any step fails, stop release and follow the release rollback procedure. Sign out of each profile. Remove access for the synthetic student using the test roster.

#### Content and recovery

The numerical checks covered all 155 published number questions and all nine typed numeric workbook keys. The signed-in checks covered incomplete workbook confirmation, feedback, saved answers, retries and keyboard focus. The journal and critique ask before discarding edits. The warning does not recover unsaved text after a forced exit. Browser history actions that stay in the same document can bypass the warning.

For B3-04, the source database used the earlier Unit 1 paragraphs from `1a1a9c6e4`. A local operator created a school, teacher and student. The fixture added a completed phase, two graded submissions, two teacher-scored workbook attempts and an old address limit. Convex exported a private snapshot with file storage. A second empty local deployment imported it with `--replace-all`. This option replaces the target data. Use it only on a verified, disposable target.

The comparison matched every field in 13 rows. These included one organization, two profiles, two credentials, one class, one enrollment, two submissions, one progress record, two workbook grades and one login limit. After the corrected curriculum was published locally, the same comparison passed again. Tests separately checked both corrected paragraphs and all activity records. Publication rejects other changes to existing lesson text. The public repair mutation was removed.

Before school publication, obtain approval for a protected school backup. Repeat the restore in an isolated deployment. Compare all school records, attempts and files. Keep the release blocked until the restore and live sign-in checks pass.
