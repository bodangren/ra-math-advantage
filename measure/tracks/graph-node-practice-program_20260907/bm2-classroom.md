# Business Math classroom acceptance

Daniel requested classroom readiness and direct OpenAI grading on 21 December 2026. Keep the [workbook requirements](./bm2-workbook-scope.md) and [verified course](./bm2-implementation-verification.md). Keep 13 weeks, eight units, 88 lessons and the capstone. Check the timetable before a schedule change. Keep files inside the app.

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
2. The teacher entered 9 out of 10. The skill report showed a final grade without criterion scores. The teacher corrected the grade to full credit by criterion. The student received the first independent check.
3. The student submitted the same answer twice. Both requests returned the same result. The server rejected a different answer for the same attempt. Both reports showed one result and the same review history.
4. The teacher opened the capstone in the review queue. The teacher recorded a live defense outcome and a comment. The student saw both after reloading. The defense has two outcomes, “Meets expectations” and “Try again.” Feedback has a 500-character limit. The observation does not change the workbook grade.

The local update ran twice. The 26 prior progress records, six submissions, three workbook attempts, 89 lesson versions and 460 phase versions remained unchanged. The new Lesson 1.1 added one lesson version and six phases. A local restore used a disposable in-memory copy. Database integrity checks passed. The restored rows in all three storage tables matched the original demo database. Production backup, recovery and release checks remain open.

## Classroom decisions

- Keep skill practice off until the teacher approves the skill mappings, five prerequisite links and review questions. Set `BM2_SKILL_REVIEWS=enabled` only for the approved runtime. The proposed rule permits the next exercise after one correct independent check on each prerequisite. The shared scheduler checks the latest three reviews and retention for mastery. The reports use the current grade. A corrected decision excludes checks from before the correction. Verify a full review cycle on school devices.
- Keep all 89 lessons in order. The phase estimates total 4,517 minutes. Unit 1 needs 770 minutes. Each of Units 2 through 8 needs 525 minutes. The capstone needs 72 minutes. Seven 50-minute periods per week for 13 weeks leave 33 minutes for other work. Confirm the school timetable, class size, time for retakes and time for each defense.
- The sixth sign-in from the same address returned HTTP 429 during repeated local tests. The current limit counts all requests, including successful sign-ins. It permits five per address in 15 minutes. A class can share one address. The [authentication migration](../bm2-convex-auth-v2_20261114/spec.md) replaces this limit. Require a successful full-class sign-in on the school network before release. Keep the current protection in place until the replacement is verified.
- Verify keyboard access, assistive technology, teacher review time and concurrent submissions. Check each role on the deployed application. Obtain the required curriculum and release approvals.

## Grading comparison

Run `node --import tsx scripts/check-workbook-grading.ts` in `apps/bus-math-v2` for the offline check. The 27 cases cover complete, incorrect and incomplete work for each unit assessment and the capstone. The 234 draft criterion scores need independent teacher review. Case numbers start at 1. The live offset starts at 0.

After secure configuration, teacher review and explicit spending approval, use `--live --limit 3` for the first three cases. Check the cost, time, point differences, missing evidence and any response failures. Stop for review if a result differs. Use `--offset 3` with an approved limit to continue without repeating those cases. Use only synthetic work. No live test or production deployment has run for these changes.
