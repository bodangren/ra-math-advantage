# Business Math interface and usability fixes

## Overview

Resolve the 101 findings in the [Business Math review](../../reports/ui-ux-review-bus-math-2026-12-23.md).
Students must be able to finish a lesson, recover from a failed save and understand their results.
Teachers must be able to find work, make a grading decision and identify the next skill to teach.

The report used development data at commit `453408b66`. Its screenshots are local.
Reproduce each finding on the current version. Use the report's route and check for each finding.
Record existing fixes with test evidence. Count each primary identifier once. Keep aliases with their primary finding.

| Report severity | Count |
| --- | ---: |
| Blocks a student | 17 |
| Confuses | 63 |
| Polish | 21 |

Treat all 17 reported blockers as release blockers. Add four classroom blockers.
These are exhausted attempts (BMP-18), empty submissions (BMP-27), teacher grading (BMT-16) and incomplete course results (BMT-31).
The 21 blockers are a subset of the 101 findings. The [plan](./plan.md) groups work by classroom activity.
Check access to all critical actions from the first phase.

## Functional requirements

### Submission and assessment

- Check every required published activity against its scoring and completion rules.
  Repair guided balance sheets in Lessons 1.4 and 1.7 together.
  Require meaningful work. Support drafts, revision, feedback and the next phase.
  Disabling automatic scoring alone cannot satisfy these conditions.
  Test a new lesson version and rollback on a local copy. Preserve previous attempts and progress.
- Use choices for fixed answer sets. Accept equivalent spellings and well-formed numeric inputs such as `$1,750` where appropriate.
  Reject malformed grouping, wrong units and wrong signs. Apply the same rules on the server.
- Restore saved responses and marks after a reload. Give feedback on each part.
  Show a safe hint or a direction to review when an explanation contains the answer or is missing.
  Withhold solutions while another attempt is possible. Apply the assessment release policy on the server.
- Separate saved work, pending review, a passing result and permission to advance.
  Enforce the published completion rule. Show the reason for a lock and the next action.
  A failed save must preserve input. A retry must not create a second attempt for the same submission.
  Teacher and administrator previews must not write student progress.
- Keep the published attempt limits and passing scores. Show the remaining attempts and a retry control.
  Preserve the history after exhaustion. Never give a pass for an exhausted attempt.
- Reject empty workbooks on the client and server. Exclude locked cells and unchanged starter data from student evidence.
  Keep incomplete drafts. Identify missing entries without disclosing expected values.

### Policy decisions before implementation

| Decision | Proposed behavior for Daniel to review |
| --- | --- |
| After two unsuccessful summative attempts | Let the assigned teacher open one additional attempt for that student and check. Preserve both results. |
| Incomplete workbook with student entries | Warn about missing entries. Let the student confirm a partial submission for teacher review. Give no automatic credit for missing work. |

### Workbook review and reporting

Follow the [workbook requirements](../graph-node-practice-program_20260907/bm2-workbook-scope.md).
Keep spreadsheet work in the app. Provide no workbook import, export or external submission route.

- Let students write explanations, review their submission status and read final criterion feedback.
  Protect answer keys, private teacher notes and provider output.
- Save each submission before grading. Show formulas, verified results and missing evidence for the selected attempt.
  Label artificial intelligence (AI) scores as preliminary. Show any cost warning before a paid request.
  Only the assigned teacher can approve, override or correct a grade. Support manual review without an AI result.
  A late proposal cannot replace a teacher decision. A retake requires its own decision.
- Warn before a total-only decision removes criterion scores. A total alone cannot award skill credit.
  Confirm the saved student, attempt and result before advancing the queue.
  Link to the existing live defense record for that capstone attempt.
- Show completed lessons, pending reviews and final scores for each unit. Explain empty cells.
  Use distinct enrolled students for class counts. Enforce assignment and enrollment dates on the server.
  Test transfers, inactive accounts and teachers with no students.

### Curriculum, skills and study

Keep the full school year. Each period lasts 40 to 45 minutes. Fit the required work into 40 minutes. Semester 1 has 18 to 20 weeks. Each of eight units includes seven instruction days, three project days and one test day. Semester 2 has about 15 weeks before graduation. The Investor-Ready Plan capstone takes 13 weeks.
Preserve the finance and business math objectives. Discuss structural changes with Daniel first.

- Align practice and assessments with approved objectives and lesson titles.
  Hide mismatched banks until corrected. Obtain content approval before publishing revised questions.
- Keep five results distinct. Show lesson completion, final grade, demonstrated skill mastery, retention and due reviews, and live defense.
  Label the standard averages from `student_competency` separately from skill evidence in `learning_evidence`.
  Use the existing graph of 56 skills and five required links. Keep skill practice disabled until the teacher approves the mappings, links and questions.
- Require teacher introduction and eligible independent evidence. Count each result once.
  Exclude drafts, group scores, preliminary grades, aggregate grades and completion alone.
  Recheck skill status after a correction and a later independent success.
- Give a new student a way to study unseen glossary terms. Keep that activity separate from scored skill review.
  Distinguish no work, no due items, no matching terms and a load failure.

### Navigation and accessibility

Use the [Business Math design system](../../../apps/bus-math-v2/DESIGN.md) and [writing guidelines](../../../apps/bus-math-v2/product-guidelines.md).
Give students a visible route to their next task. Give teachers direct access to class and student work.
Provide keyboard alternatives to dragging. Keep focus visible. Announce results once.
Check light and dark themes. Keep controls readable without page overflow.
Allow horizontal scrolling inside a wide spreadsheet or table when necessary.

## Acceptance criteria

1. Account for all 101 findings in the plan. Record the test or manual observation for each result.
   Document any approved alternative and its reason. Leave unresolved work open.
2. Complete the required submission, retry, review, correction, retake and defense paths using synthetic accounts.
   Verify saved results after a reload. Confirm that unauthorized users cannot see or change them.
3. Reconcile the class, individual and student views with the same attempt history.
   Verify all eight units and the capstone. Test an empty class and a class with mixed results.
4. Repeat the report checks on a local production build at 390 × 844 and 1366 × 768.
   Add a tablet, keyboard-only use, a screen reader, touch, mouse dragging, both themes and print.
   Record any unavailable device or untested condition.
5. Pass the [Measure checks](../../workflow.md) and obtain manual verification for each phase.
   Separate local results from school and production acceptance.

## Dependencies and exclusions

- The [Graph Node Practice Program](../graph-node-practice-program_20260907/plan.md) owns BM-F, BM-G and BM-H.
  Reuse its [classroom checks](../graph-node-practice-program_20260907/bm2-classroom.md).
  Report timing, teacher workload and device results there. A rehearsal with 25 synthetic students cannot confirm the school timetable.
- The [authentication track](../bm2-convex-auth-v2_20261114/spec.md) owns the shared-address sign-in limit.
  The sixth local sign-in returned HTTP 429. Keep protection in place.
  Require successful sign-in for the full class from one school address before classroom release.
  This external check does not block local interface work.
- The [deployment track](../prod-deploy-pipeline_20261114/spec.md) owns production deployment.
  Use simulated AI responses here. Live OpenAI comparisons require separate approval and secure setup.
  This track excludes credential changes, paid calls, production data changes and work on other courses.
