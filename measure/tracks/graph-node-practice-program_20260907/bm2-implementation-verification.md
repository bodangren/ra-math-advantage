# Business Math implementation and verification

Graph Node Practice Program · Tasks 3.5, 4.6 and 5.5 · 19 December 2026

## Course decisions

Keep the eight units in Semester 1. Reserve 13 weeks in Semester 2 for the capstone. The counts below describe the build at the time of verification. Each unit has seven instructional lessons, three project stages and one individual assessment. This earlier build combined two milestones in one lesson. The [full-year plan](./bm2-classroom.md#full-year-pacing) replaces that structure and the earlier time estimates. The [course overview](../../../apps/bus-math-v2/curriculum/accounting_excel_curriculum.md) lists the products. The [published lessons](../../../apps/bus-math-v2/lib/curriculum/published-manifest.ts) and [workbook cases](../../../apps/bus-math-v2/lib/curriculum/workbooks/) supply the student tasks.

The [audit](./bm2-curricular-coherence-review.md), [lesson table](./bm2-lesson-review.csv) and [prerequisite table](./bm2-prerequisite-review.csv) describe the original course. Use the new lesson and workbook requirements when an earlier desktop exercise differs.

Use one assigned project case per unit. Use the first group dataset as the basis for the project. Supply missing balances and assumptions in the workbook. Keep the alternative source files available to staff. The app does not rotate teams through the six historical datasets. Give each student a separate workbook. Require a contribution, a revision after peer review and a defense. Use a separate case for the individual assessment.

## Published workbooks

The app publishes 214 activities. Of these, 87 require teacher review. There are 36 workbooks with linked sheets. The totals below count an assignment each time a project stage requires a submission. A target is a value or formula that the server checks. The teacher also reviews written responses.

| Unit | Workbooks | Linked sheets in use | Targets | Formulas | Check on the assigned project |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 | 9 | 0 | 87 | 51 | Assets of $8,990 equal $4,450 of liabilities plus $4,540 of equity. Both chart values use the ledger totals. |
| 2 | 11 | 6 | 256 | 183 | Prepare a trial balance in Lesson 2.5. Post both sides of each project entry. Revenue of $1,260 less expenses of $150 gives income of $1,110. |
| 3 | 11 | 9 | 120 | 114 | Repair the wrong income link in Lesson 3.6. Link income, equity, cash and the balance sheet. Both sides equal $10,500. |
| 4 | 11 | 5 | 63 | 63 | Look up pay rates. Apply overtime and round deductions. Net wages of $2,407.50 and liabilities of $562.50 reconcile to $2,970 of expense. |
| 5 | 11 | 5 | 60 | 60 | Compare depreciation methods on the same asset. Subtract $2,100 from $11,550 for a book value of $9,450. Check salvage and the cash adjustment. |
| 6 | 11 | 4 | 67 | 67 | First-in, first-out costs $798. Last-in, first-out costs $861. Closing work in progress equals $1,250 plus $1,533 less $940. |
| 7 | 11 | 0 | 241 | 238 | Calculate 12 payments on $10,500. Check the closing balance to the nearest cent. Coverage under stress falls below one for the full loan. |
| 8 | 11 | 6 | 98 | 98 | Reconcile the three statements. Check cash of $3,465 and downside cash of $1,890. Verify the target at 190 units. |
| Capstone | 1 | 1 | 24 | 24 | Reuse the Unit 8 formulas. Interest of $20 reduces income from $1,575 to $1,555 and cash to $3,445. The target increases to 191 units. Compare a 4% ownership offer and defend the plan. |
| Total | 87 | 36 | 1,016 | 898 | Every required formula has a separate input change. |

The workbook supplies the layout, money formats, validation controls and chart locations. Students enter formulas, fill down, link sheets and run temporary scenarios. They calculate a target directly and verify it. The student app has no spreadsheet file transfer. Staff can still view archived examples. Removing file transfer cannot prove who completed the work.

## Ledger and pilot

1. Start with $8,760 of assets, $5,150 of liabilities and $3,610 of equity.
2. Record seven events. Close with $12,960 of assets, $7,850 of liabilities and $5,110 of equity. Keep transfers within assets separate from revenue.
3. Use that close for guided work in Lesson 1.4. Use a new case for the graded sheet. Assets of $12,260 equal $6,250 of liabilities plus $6,010 of equity.
4. Check classification separately from subtotal formulas. A fixed zero fails the changed-input check. An equivalent sum passes. When a code is wrong, show the actual amount and check the formula again with corrected entries. Preserve the submitted grid.
5. Check the error cases in Lessons 1.5 and 1.6. Distinguish a missing entry from a zero. Permit the stated negative balance exception. Link the chart in Lesson 1.7.

## Evidence and next instruction

The [graph](../../../apps/bus-math-v2/curriculum/skill-graph/README.md) retains 89 identifiers. It separates 56 skills from 24 project stages, eight assessments and the capstone. The 165 activity mappings cover guided practice, independent practice and assessment for 55 skills. Each blueprint identifies the worked example. The Lesson 1.1 event pilot retains its publication restriction. Sorting an account does not prove that a student can trace both effects of an event.

Use the five required links for readiness tests. Event analysis and classification precede the unaided transaction sequence. Classification precedes the classified statement. Debit and credit selection precedes journal entries. The distinction between employee deductions and employer costs precedes the explanation of payroll liabilities. The [decision tests](../../../apps/bus-math-v2/__tests__/curriculum/business-readiness.test.ts) exercise the shared knowledge space engine. The tests do not activate adaptive progression.

For Units 2 through 8, questions q1 through q7 in the individual assessment follow the order of the seven instructional lessons. The [49 item checks](../../../apps/bus-math-v2/__tests__/curriculum/unit-assessments.test.ts) name the operation and calculate each answer separately. Use a number as evidence for that calculation only. Inspect the formula and the explanation before deciding whether the student can build a model. Use sheet addresses in the teacher view.

| Observed error | Next check | Preserve this evidence |
| --- | --- | --- |
| The student selects a wrong code in Lesson 1.4. | Review the account type in 1.2. Recheck the subtotal with the correct code. | A correct linked formula. |
| A journal balances but the ledger is wrong. | Compare each posting with the document and the debit or credit side in 2.4. | Correct journal entries. |
| Equity uses sales instead of net income. | Check 3.6 with revised expenses. Check distributions separately in 3.3. | Correct profit calculations. |
| Gross wages are correct but the employer cost is wrong. | Check the employer contribution in 4.5 before an explanation in 4.7. | Correct pay rates and overtime. |
| A method reduces value below salvage. | Check the remaining depreciable amount in 5.5. | A correct straight-line schedule. |
| The student omits the transfer in Jobs B9. | Reconcile unfinished jobs in 6.6. | Correct margin and markup calculations. |
| The student uses ordinary cash in B13 for the downside case. | Recalculate payment coverage in 7.5. | A correct schedule and final balance. |
| An inventory increase adds cash in 8.4. | Check the working capital sign in 3.4. Verify the depreciation adjustment separately. | Correct investing and financing cash flows. |
| The dashboard displays a fixed sales result. | Change volume in 8.1. Check the dashboard link. | A correct revenue calculation. |
| The plan balances but lacks a defense. | Ask the student to trace a changed assumption. Observe the live defense. | Verified statement links. Do not infer payroll proficiency. |

## Submission and grade controls

A student can save a draft before enrollment. A new submission requires an active teacher in the same organization. New teacher-created student accounts join that teacher's class. Follow the [roster instructions](../../../apps/bus-math-v2/DEVELOPMENT.md) for existing accounts. A new enrollment does not give access to prior submissions.

The server preserves the submitted cells and recalculates the formulas. It checks assignment values and changed inputs. It saves the attempt before it requests a preliminary grade from artificial intelligence (AI). The request includes instructions, assigned values, relevant answers and verified checks. The app validates criterion identifiers, point limits and cited cells. The assigned teacher can approve the proposal or enter a replacement score. A missing or invalid response leaves the work available for manual grading.

A pending submission can complete the activity phase. It cannot supply a final grade. Replaying the request returns the same attempt. A revision needs its own decision. A late proposal cannot change a teacher decision. Neither a workbook submission nor a group score grants automatic mastery. The teacher evaluates the live capstone defense.

The seed keeps earlier versions, attempts and progress. It does not copy completion to a changed assessment. Units 2 through 8 and the capstone use version 3. Unit 1 uses version 3 for Lessons 4 through 7 and Lesson 11. The other Unit 1 lessons use version 2.

## Verification record

I used the existing lockfile in a separate local checkout. I did not change a package or deploy to production. The browser used a new local Convex database and test accounts. The local provider returned simulated scores through the normal OpenRouter client. No paid model request ran. These checks verify the grading workflow. They do not establish the accuracy of a live model on student writing.

- Checked all 89 lesson durations, all source references and all 165 activity mappings against the published activity properties. Rebuilt the graph documents twice. The outputs matched.
- Counted 503 rubric criteria and 920 changed-input checks. These counts include repeated project stages. Recalculated the 49 individual lesson checks in Units 2 through 8. All matched. The seven unit assessments use 49 additional questions.
- Tested equivalent formulas, fixed values, cash signs, alternative classifications, input bounds, sheet references, revisions, earlier submissions and late proposals. The independent review found two gaps. The app now prevents a student from using an attempt without an eligible reviewer. The grading request now includes the task and assigned source values.
- Tested the public navigation and signed-in teacher and student flows in desktop Chrome. The teacher created a student account. The student completed guided work, saved drafts and submitted the Lesson 1.4 balance sheet and Lesson 2.1 journal. The student changed Cash from $6,000 to $6,100. The difference increased by $100. Restoring the workbook returned the difference to zero. The server verified all 20 target cells in Lesson 1.4.
- The teacher approved 10 of 10 points for Lesson 1.4 and changed the Lesson 2.1 proposal to 9 of 10 points. The student saw both final grades after reopening the lessons. A separate run confirmed manual grading without a proposal. Retrying the same submission returned the original attempt.
- Opened the project workbooks in Units 3 through 8 as a student. Entered linked formulas in the capstone. Reopened the saved draft and verified both income figures. Automated case tests cover the other assignments. The browser test did not submit all 87 workbooks.
- Verified that all 38 former public templates match the archived files. No workbook template remains at its old public address. Student requests for archived workbooks failed. Staff access remained available.

The focused run passed 724 tests in 44 suites. The coverage report measured the workbook grid, draft and review components, eligibility checks, calculator, preliminary grading and teacher grade route. It reported 92.32% statement coverage, 88.66% branch coverage and 95.36% line coverage. These figures apply to the reported modules. They do not measure the full app or the curriculum data.

The Business Math format, lint, type and production build checks passed with the locked dependencies. The repository format, lint and package build checks passed. The project keeps the shared phase checkpoints open until the other courses complete their checks. This work did not change the other courses or publish the curriculum to a school database.

The repository type check passed after a local Integrated Math 3 build supplied its generated server entry. The verification checkout used revision `cbe3fda7d` and the Business Math changes. The concurrent audit continued in the main checkout.

The full Business Math run covered 3,115 tests in 419 suites. It passed 410 suites on the first run. Two assessment tests expected the earlier task descriptions. The revised expectations preserve the stable identifiers, exact task descriptions and evidence exclusions. Seven cross-course preview suites reached the default one-second wait while a component was loading. All 15 tests in these nine suites passed together on a separate run with a 12-second Testing Library wait. This temporary setting applied only to the verification checkout. The repository keeps its original wait setting.
