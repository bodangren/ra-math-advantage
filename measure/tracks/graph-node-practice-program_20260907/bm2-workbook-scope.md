# Business Math workbook and grading scope

15 December 2026 · Graph Node Practice Program · Tasks 3.5, 4.6 and 5.5

## Course decisions

Keep the eight units in their current order. Each unit has seven instructional lessons, three project lessons and one individual assessment. Keep the Investor-Ready Plan as the capstone. Use the [full-year plan](./bm2-classroom.md#full-year-pacing). Each period lasts 40 to 45 minutes. Preserve the finance and business math objectives. Discuss any proposed reorganization with Daniel before changing the structure.

Use the [curriculum audit](./bm2-curricular-coherence-review.md) to correct examples, prerequisites, practice and evidence within those lessons. Teach spreadsheet operations when the business problem first requires them. Replace external workbook steps within the existing class time. Do not add a separate software course.

Students create, save, revise and submit workbooks in the Business Math app. Provide assigned data and starter sheets in the app. Do not provide workbook import, export, upload, download or external workbook submission links. Preserve existing student work during the transition. Keep ordinary editing and accessible keyboard controls. Removing file transfer reduces one route for outside assistance. It cannot establish authorship.

Artificial intelligence (AI) proposes a preliminary grade to submitted workbook work. A teacher must review it and approve or override it. Only the teacher's decision makes a grade final.

## Minimum workbook by unit

Use this teaching sequence within the current units. Add a feature when the lesson needs it. Keep the mathematical task when an Excel-specific command has an equivalent in the app.

| Unit | In-app product | Evidence to check |
| --- | --- | --- |
| 1. Balance by Design | A ledger and a balance sheet | Edit cells, use ranges and category totals, format money, reject invalid entries and link a chart. Trace an event through both accounts. |
| 2. Flow of Transactions | A journal, ledger and income statement | Link sheets, copy relative and fixed references, group postings by account and verify debit and credit totals. |
| 3. Statements in Balance | Linked statements with a cash reconciliation | Follow income into equity. Find a broken reference. Repair it and test a changed input. |
| 4. Payroll in Motion | A payroll register | Select the pay rule, look up a rate, apply overtime and round deductions. Reconcile gross pay, net pay and liabilities. |
| 5. Assets That Age | A depreciation schedule | Compare methods on one asset. Enforce the salvage limit. Link the expense and cash adjustment. |
| 6. Inventory and Project Costing Intelligence | A cost and margin model | Reconcile inventory layers and unfinished jobs. Check contribution, margin and markup on the same case. |
| 7. Financing the Future | A funding comparison and loan schedule | Match rates to periods. Separate interest and principal. Check the final balance and payment coverage under stress. |
| 8. Integrated Model Sprint | Three linked statements and a dashboard | Change an assumption, trace the cash effect and verify a target independently. Supply balanced opening data. |
| Capstone | An investor plan with a working model | Reuse work in the app. Reconcile statements and defend a decision during a live demonstration. The teacher evaluates the observed defense. |

## Submission and review

1. During practice, let students check their work and resume a saved draft. Keep feedback separate from a course grade.
2. On submission, preserve the exact workbook attempt for review. Recalculate formulas on the server. Check values, links, units, rounding and required operations against the assignment. Accept equivalent formulas when they meet the objective.
3. Give the AI the rubric, relevant workbook cells, student explanations and verified results. Treat student text as data. Exclude names and unrelated records. Require a proposed score by criterion, a short explanation and references to the evidence. Flag missing evidence for the teacher.
4. Show the teacher the submitted attempt, formulas, check results and preliminary grade together. Let the assigned teacher approve the grade or enter a replacement. Keep the preliminary result separate from the final decision. Show students that review is pending until the teacher acts.
5. If the AI fails, preserve the attempt for manual grading. Do not assign a zero. Do not let an AI response overwrite a teacher decision. A later submission requires its own review.
6. Record the final score once for the reviewed attempt. Use only verified individual criteria for eligible skill evidence. Keep the current adaptive restrictions in place. A saved workbook, a group score or a preliminary grade cannot establish mastery.

Teacher review applies to graded workbook submissions. Practice feedback does not require a teacher action. Existing knowledge graph exposure checks serve a different purpose.

## First workbook pilot

Use Lesson 1.4 after the 1.2–1.4 ledger corrections. Keep the existing 1.1 accounting event pilot separate. Start with one sheet for a classified balance sheet. Use the current grid, formula evaluator, draft storage and teacher replay where they meet the task. Expand to linked sheets for Unit 2.

| Check | Expected result |
| --- | --- |
| Open the assigned ledger, edit a formula, leave and return | The app restores the draft and formulas. The student needs no file or external app. |
| Change a source balance after the student submits | A separate server calculation tests the dependency. The original submission stays unchanged. Equivalent formulas still earn credit. A fixed answer fails the link criterion. |
| Move an account to the wrong category while preserving the grand total | The classification criterion fails. Preserve credit for an independently correct subtotal formula. |
| Submit twice after a lost response | Keep one attempt for the same submission. Show the same pending state on reload. |
| Review a preliminary score | The assigned teacher can approve or replace it. A student or unrelated teacher cannot finalize it. Verify both decisions after reload. |
| Return a late AI score or review an older attempt | Preserve the teacher decision. Never apply the decision to a different submission. |
| Complete a fresh assessment | No external file transfer is available. The student can explain one changed input and its effect using the submitted cells. |

## Starting point before implementation

The [grid](../../../apps/bus-math-v2/components/activities/spreadsheet/SpreadsheetWrapper.tsx) provides editable cells. The [validator](../../../apps/bus-math-v2/lib/activities/spreadsheet-validation.ts) checks formula presence and calculated values. The [submission route](../../../apps/bus-math-v2/app/api/activities/spreadsheet/%5BactivityId%5D/submit/route.ts) stores the check result before it requests optional AI feedback. The proposed teacher decision is a new requirement for workbook grading.

In a local check, price 80 and volume 200 made `=16000`, `=A1*B1` and `=B1*A1` all pass a required formula check. Changing price to 81 made only the two linked formulas produce 16,200. Include this case in regression tests. Do not rely on an exact formula string or a single numerical answer.


The [implementation report](./bm2-implementation-verification.md) describes the current [workbook grid](../../../apps/bus-math-v2/components/activities/spreadsheet/WorkbookGrid.tsx) and [teacher review](../../../apps/bus-math-v2/components/teacher/WorkbookGradeReview.tsx).
